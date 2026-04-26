import { TZDate } from "@date-fns/tz"
import { addWeeks, startOfWeek, addDays, format } from "date-fns"
import { hu, enUS } from "date-fns/locale"
import { NextResponse } from "next/server"
import { TypedLocale } from "payload"

import { getCalendarEventsForWeek, parseClinicShift } from "@/lib/googleCalendar"
import { getBusinessHours, getDoctorProfiles, getSiteLabels } from "@/lib/payload-utils"
import {
  CalendarApiResponse,
  DaySchedule,
  SlotWithDoctors,
  TimeSlot,
  DoctorInSlot,
} from "@/types/calendar"

const MIN_OFFSET = -4
const MAX_OFFSET = 4

const DAY_MAP: Record<string, number> = {
  Monday: 0,
  Tuesday: 1,
  Wednesday: 2,
  Thursday: 3,
  Friday: 4,
  Saturday: 5,
  Sunday: 6,
}

function parseTime(time: string): number {
  const [hours] = time.split(":").map(Number)
  return hours
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const rawOffset = parseInt(searchParams.get("offset") || "0", 10)
  const weekOffset = Math.max(MIN_OFFSET, Math.min(MAX_OFFSET, rawOffset))
  const locale = (searchParams.get("locale") as TypedLocale) || "hu"

  try {
    const results = await Promise.allSettled([
      getBusinessHours(locale),
      getSiteLabels(locale),
      getDoctorProfiles(locale),
      getCalendarEventsForWeek(weekOffset),
    ])

    const businessHours = results[0].status === "fulfilled" ? results[0].value : null
    const siteLabels = results[1].status === "fulfilled" ? results[1].value : null
    const doctorProfiles = results[2].status === "fulfilled" ? results[2].value : null
    const events = results[3].status === "fulfilled" ? results[3].value : []

    const doctorFallbackPosition = siteLabels?.calendarDoctorFallbackPosition ?? "Állatorvos"

    const dateLocale = locale === "hu" ? hu : enUS
    const now = new TZDate(new Date(), "Europe/Budapest")
    const weekStart = addWeeks(startOfWeek(now, { weekStartsOn: 1 }), weekOffset)
    const weekEnd = addDays(weekStart, 6)

    const weekRange = `${format(weekStart, "MMM d.", { locale: dateLocale })} - ${format(weekEnd, "MMM d.", { locale: dateLocale })}`

    const mappedDays: DaySchedule[] = Array.from({ length: 7 }).map((_, index) => {
      const date = addDays(weekStart, index)
      const dateString = format(date, "yyyy-MM-dd")
      const dayName = format(date, "EEEE", { locale: dateLocale })

      const dayNameCapitalized = dayName.charAt(0).toUpperCase() + dayName.slice(1)

      const specialDay = businessHours?.specialDays?.find((sd) => {
        if (!sd.date) return false
        return sd.date.slice(0, 10) === dateString
      })

      let isClosed = true
      let specialLabel: string | undefined
      let slotsSource: Array<{
        openingTime?: string | null
        closingTime?: string | null
        id?: string | null
      }>

      if (specialDay) {
        isClosed = specialDay.closed ?? false
        specialLabel = specialDay.label || undefined
        slotsSource = specialDay.slots ?? []
      } else {
        const dayKey = Object.keys(DAY_MAP).find((key) => DAY_MAP[key] === index) || ""
        const dayHours = businessHours?.days?.find((d) => d.day === dayKey)
        isClosed = dayHours?.closed ?? true
        slotsSource = dayHours?.slots ?? []
      }

      const slots: SlotWithDoctors[] = []

      if (!isClosed && slotsSource.length > 0) {
        for (const slotData of slotsSource) {
          if (!slotData.openingTime || !slotData.closingTime) continue

          const slot: TimeSlot = {
            id: slotData.id || `${index}-${slotData.openingTime}`,
            openingTime: slotData.openingTime,
            closingTime: slotData.closingTime,
            openingHour: parseTime(slotData.openingTime),
            closingHour: parseTime(slotData.closingTime),
          }

          const doctorsInSlot: DoctorInSlot[] = []
          const dayEvents = events.filter((e) => e.date === dateString)

          for (const event of dayEvents) {
            const parsed = parseClinicShift(event.summary)
            if (!parsed) continue

            const shiftOverlapsSlot = parsed.timeRanges.some(
              (range) => range.startHour < slot.closingHour && range.endHour > slot.openingHour,
            )

            if (shiftOverlapsSlot) {
              const profile = doctorProfiles?.find(
                (p) => p.shortName?.toLowerCase() === parsed.name.toLowerCase(),
              )

              if (!profile) continue

              if (!doctorsInSlot.some((d) => d.shortName === parsed.name)) {
                doctorsInSlot.push({
                  name: profile.fullName || parsed.name,
                  shortName: parsed.name,
                  position: profile.position || doctorFallbackPosition,
                  slug: profile.slug || null,
                  sortOrder: profile.sortOrder ?? 999,
                })
              }
            }
          }

          doctorsInSlot.sort((a, b) => a.sortOrder - b.sortOrder)
          slots.push({ slot, doctors: doctorsInSlot })
        }
      }

      return {
        dayName: dayNameCapitalized,
        dayNameShort: dayNameCapitalized.slice(0, 3),
        dateDay: date.getDate(),
        dateString,
        isClosed,
        slots,
        specialLabel,
      }
    })

    let hasMorning = false
    let hasAfternoon = false
    for (const day of mappedDays) {
      if (!day.isClosed) {
        for (const { slot } of day.slots) {
          if (slot.openingHour < 12) hasMorning = true
          else hasAfternoon = true
        }
      }
    }
    const needsBothRows = hasMorning && hasAfternoon
    const maxSlots = needsBothRows ? 2 : 1

    const response: CalendarApiResponse = {
      days: mappedDays,
      needsBothRows,
      maxSlots,
      weekRange,
      navLabels: {
        prevWeek: siteLabels?.calendarPrevWeek ?? "Előző hét",
        nextWeek: siteLabels?.calendarNextWeek ?? "Következő hét",
        today: siteLabels?.calendarToday ?? "Ma",
        todayAriaLabel: siteLabels?.calendarTodayAriaLabel ?? "Ugrás a mai napra",
        currentWeek: siteLabels?.calendarCurrentWeek ?? "Aktuális",
        closedLabel: siteLabels?.calendarClosed ?? "Zárva",
        noScheduleLabel: siteLabels?.calendarNoSchedule ?? "Még nincs beosztás",
        morningLabel: siteLabels?.calendarMorning ?? "Délelőtt",
        afternoonLabel: siteLabels?.calendarAfternoon ?? "Délután",
        errorLabel: siteLabels?.calendarError ?? "Hiba történt a naptár betöltésekor.",
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Calendar API Route Error:", error)
    return NextResponse.json({ error: "Failed to fetch calendar schedule." }, { status: 500 })
  }
}
