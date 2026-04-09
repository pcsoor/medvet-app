import configPromise from "@payload-config"
import { Clock } from "lucide-react"
import { unstable_cache } from "next/cache"
import { getLocale } from "next-intl/server"
import { getPayload, TypedLocale } from "payload"

import { CalendarGrid } from "./CalendarGrid"
import { WeekNavigation } from "./WeekNavigation"

import type { SiteLabel } from "@/payload-types"

import { Link } from "@/i18n/routing"
import { getLocalizedDayNames } from "@/lib/dayNames"
import {
  formatLocalDate,
  getCalendarEventsForWeek,
  prefetchAdjacentWeeks,
  parseClinicShift,
  getWeekRange,
  formatWeekRange,
} from "@/lib/googleCalendar"
import { DaySchedule, SlotWithDoctors, TimeSlot, DoctorInSlot } from "@/types/calendar"

const getBusinessHours = unstable_cache(
  async (locale: TypedLocale) => {
    const payload = await getPayload({ config: configPromise })
    return payload.findGlobal({ slug: "business-hours", locale })
  },
  ["business-hours"],
  { revalidate: 300 },
)

const getSiteLabels = unstable_cache(
  async (locale: TypedLocale) => {
    const payload = await getPayload({ config: configPromise })
    return payload.findGlobal({ slug: "site-labels", locale }) as Promise<SiteLabel>
  },
  ["site-labels"],
  { revalidate: 300 },
)

const getDoctorProfiles = unstable_cache(
  async (locale: TypedLocale) => {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: "doctors",
      limit: 50,
      locale,
      sort: "sortOrder",
    })
    return docs
  },
  ["doctor-profiles"],
  { revalidate: 300 },
)

interface CalendarBlockProps {
  weekOffset?: number
  scrollToDate?: string | null
}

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

export async function CalendarBlock({ weekOffset = 0, scrollToDate }: CalendarBlockProps) {
  const locale = (await getLocale()) as TypedLocale

  const [businessHours, siteLabels, doctorProfiles, events] = await Promise.all([
    getBusinessHours(locale),
    getSiteLabels(locale),
    getDoctorProfiles(locale),
    getCalendarEventsForWeek(weekOffset).catch((error) => {
      console.error("Error fetching Google Calendar events:", error)
      return [] as Awaited<ReturnType<typeof getCalendarEventsForWeek>>
    }),
  ])

  prefetchAdjacentWeeks(weekOffset)

  const DAY_NAMES = getLocalizedDayNames(locale)
  const closedLabel = siteLabels.calendarClosed ?? "Zárva"
  const noScheduleLabel = siteLabels.calendarNoSchedule ?? "Még nincs beosztás"
  const doctorFallbackPosition = siteLabels.calendarDoctorFallbackPosition ?? "Állatorvos"
  const morningLabel = "Délelőtt"
  const afternoonLabel = "Délután"

  const { start: weekStart, end: weekEnd } = getWeekRange(weekOffset)
  const weekRange = formatWeekRange(weekStart, weekEnd)
  const isCurrentWeek = weekOffset === 0

  const days: DaySchedule[] = DAY_NAMES.map((dayName, index) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + index)
    const dateString = formatLocalDate(date)

    const specialDay = businessHours.specialDays?.find((sd) => {
      if (!sd.date) return false
      const sdDate = sd.date.slice(0, 10)
      return sdDate === dateString
    })

    let isClosed: boolean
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
      const dayHours = businessHours.days?.find((d) => d.day === dayKey)
      isClosed = dayHours?.closed ?? true
      slotsSource = dayHours?.slots ?? []
    }

    const slots: SlotWithDoctors[] = []

    if (!isClosed && slotsSource) {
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
            const profile = doctorProfiles.find(
              (p) => p.shortName?.toLowerCase() === parsed.name.toLowerCase(),
            )

            if (!profile) continue

            if (!doctorsInSlot.some((d) => d.shortName === parsed.name)) {
              doctorsInSlot.push({
                name: profile.fullName || parsed.name,
                shortName: parsed.name,
                position: profile.position || doctorFallbackPosition,
                fullProfile: profile,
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
      dayName,
      dayNameShort: dayName.slice(0, 3),
      date,
      dateString,
      isClosed,
      slots,
      specialLabel,
    }
  })

  let hasMorning = false
  let hasAfternoon = false
  for (const day of days) {
    if (!day.isClosed) {
      for (const { slot } of day.slots) {
        if (slot.openingHour < 12) hasMorning = true
        else hasAfternoon = true
      }
    }
  }
  const needsBothRows = hasMorning && hasAfternoon

  const maxSlots = needsBothRows ? 2 : 1
  const dateStrings = days.map((day) => day.dateString)

  const daySlotGrids = days.map((day) => {
    if (day.isClosed) return null
    if (!needsBothRows) return day.slots.map((sw) => sw)

    const morning = day.slots.filter(({ slot }) => slot.openingHour < 12)
    const afternoon = day.slots.filter(({ slot }) => slot.openingHour >= 12)
    return [
      morning.length > 0 ? morning[0] : null,
      afternoon.length > 0 ? afternoon[0] : null,
    ] as (SlotWithDoctors | null)[]
  })

  const navLabels = {
    prevWeek: siteLabels.calendarPrevWeek ?? "Előző hét",
    nextWeek: siteLabels.calendarNextWeek ?? "Következő hét",
    today: siteLabels.calendarToday ?? "Ma",
    todayAriaLabel: siteLabels.calendarTodayAriaLabel ?? "Ugrás a mai napra",
    currentWeek: siteLabels.calendarCurrentWeek ?? "Aktuális",
  }

  return (
    <section className="calendar-section">
      <WeekNavigation
        weekRange={weekRange}
        isCurrentWeek={isCurrentWeek}
        currentOffset={weekOffset}
        labels={navLabels}
      />

      <CalendarGrid
        dateStrings={dateStrings}
        slotRows={maxSlots}
        weekOffset={weekOffset}
        scrollToDate={scrollToDate}
      >
        {needsBothRows && (
          <div className="calendar-row-labels">
            <div className="calendar-row-label-spacer" />
            <span className="calendar-row-label">{morningLabel}</span>
            <span className="calendar-row-label is-afternoon">{afternoonLabel}</span>
          </div>
        )}
        {days.map((day, dayIndex) => {
          const grid = daySlotGrids[dayIndex]

          return (
            <div key={day.dateString} className="calendar-day-column" data-date={day.dateString}>
              <div className={`calendar-day-header${day.specialLabel ? " is-special" : ""}`}>
                <span className="calendar-day-name">{day.dayName}</span>
                <span className="calendar-day-date">{day.date.getDate()}</span>
                {day.specialLabel && (
                  <span className="calendar-special-info" title={day.specialLabel}>
                    i
                  </span>
                )}
              </div>

              {day.isClosed ? (
                <div className="calendar-closed-card">
                  <span>{closedLabel}</span>
                </div>
              ) : (
                grid?.map((cell, cellIndex) => {
                  const isAfternoon = needsBothRows && cellIndex === 1
                  if (!cell) {
                    return (
                      <div
                        key={`spacer-${cellIndex}`}
                        className={`calendar-slot-spacer${isAfternoon ? " is-afternoon" : ""}`}
                        aria-hidden="true"
                      />
                    )
                  }

                  const { slot, doctors } = cell
                  return (
                    <div
                      key={slot.id}
                      className={`calendar-slot-card${isAfternoon ? " is-afternoon" : ""}`}
                    >
                      <div className="calendar-slot-time">
                        <Clock size={15} className="calendar-slot-time-icon" />
                        {slot.openingTime} - {slot.closingTime}
                      </div>
                      <div className="calendar-slot-doctors">
                        {doctors.map((doctor, idx) => {
                          const doctorSlug = doctor.fullProfile?.slug
                          const content = (
                            <>
                              <span className="calendar-doctor-name">{doctor.name}</span>
                              <span className="calendar-doctor-position">{doctor.position}</span>
                            </>
                          )

                          if (doctorSlug) {
                            return (
                              <Link
                                key={`${doctor.shortName}-${idx}`}
                                href={{
                                  pathname: "/orvosaink/[slug]",
                                  params: { slug: doctorSlug },
                                }}
                                className="calendar-doctor calendar-doctor-link"
                              >
                                {content}
                              </Link>
                            )
                          }

                          return (
                            <div key={`${doctor.shortName}-${idx}`} className="calendar-doctor">
                              {content}
                            </div>
                          )
                        })}
                        {doctors.length === 0 && (
                          <div className="calendar-no-doctor">{noScheduleLabel}</div>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )
        })}
      </CalendarGrid>
    </section>
  )
}
