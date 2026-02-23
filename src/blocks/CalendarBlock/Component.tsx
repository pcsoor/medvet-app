import { Clock } from "lucide-react"
import Link from "next/link"
import { getPayload } from "payload"

import {
  formatLocalDate,
  getCalendarEventsForWeek,
  parseClinicShift,
  getWeekRange,
  formatWeekRange,
} from "@/lib/googleCalendar"
import { DaySchedule, SlotWithDoctors, TimeSlot, DoctorInSlot } from "@/types/calendar"
import configPromise from "@payload-config"

import { CalendarGrid } from "./CalendarGrid"
import { WeekNavigation } from "./WeekNavigation"

interface CalendarBlockProps {
  weekOffset?: number
}

const DAY_NAMES = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"]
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

export async function CalendarBlock({ weekOffset = 0 }: CalendarBlockProps) {
  const payload = await getPayload({ config: configPromise })

  const businessHours = await payload.findGlobal({ slug: "business-hours" })
  let events: Awaited<ReturnType<typeof getCalendarEventsForWeek>> = []
  try {
    events = await getCalendarEventsForWeek(weekOffset)
  } catch (error) {
    console.error("Error fetching Google Calendar events:", error)
  }

  const { docs: doctorProfiles } = await payload.find({
    collection: "doctors",
    limit: 50,
    sort: "sortOrder",
  })

  const { start: weekStart, end: weekEnd } = getWeekRange(weekOffset)
  const weekRange = formatWeekRange(weekStart, weekEnd)
  const isCurrentWeek = weekOffset === 0

  // Build the weekly schedule
  const days: DaySchedule[] = DAY_NAMES.map((dayName, index) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + index)
    const dateString = formatLocalDate(date)

    // Check for a special day override first, then fall back to weekday hours
    const specialDay = businessHours.specialDays?.find((sd) => {
      if (!sd.date) return false
      const sdDate = sd.date.slice(0, 10) // normalize to YYYY-MM-DD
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

    // Get slots from business hours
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

        // Find doctors working during this slot on this day
        const doctorsInSlot: DoctorInSlot[] = []

        const dayEvents = events.filter((e) => e.date === dateString)

        for (const event of dayEvents) {
          const parsed = parseClinicShift(event.summary)

          if (!parsed) continue

          // Check if any of the doctor's time ranges overlap with this slot
          const shiftOverlapsSlot = parsed.timeRanges.some(
            (range) => range.startHour < slot.closingHour && range.endHour > slot.openingHour,
          )

          if (shiftOverlapsSlot) {
            const profile = doctorProfiles.find(
              (p) => p.shortName?.toLowerCase() === parsed.name.toLowerCase(),
            )

            // Only display doctors registered in Payload
            if (!profile) continue

            // Avoid duplicates
            if (!doctorsInSlot.some((d) => d.shortName === parsed.name)) {
              doctorsInSlot.push({
                name: profile.fullName || parsed.name,
                shortName: parsed.name,
                position: profile.position || "Állatorvos",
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

  // Get the maximum number of slots across all days to determine grid rows
  const maxSlots = Math.max(...days.map((day) => (day.isClosed ? 1 : day.slots.length)), 1)

  // Pass date strings to the client so it can determine "today" in the user's timezone
  const dateStrings = days.map((day) => day.dateString)

  return (
    <section className="calendar-section">
      <WeekNavigation
        weekRange={weekRange}
        isCurrentWeek={isCurrentWeek}
        currentOffset={weekOffset}
      />

      <CalendarGrid dateStrings={dateStrings} slotRows={maxSlots} weekOffset={weekOffset}>
        {days.map((day) => (
          <div key={day.dateString} className="calendar-day-column" data-date={day.dateString}>
            {/* Day header with name and date */}
            <div className={`calendar-day-header${day.specialLabel ? " is-special" : ""}`}>
              <span className="calendar-day-name">{day.dayName}</span>
              <span className="calendar-day-date">{day.date.getDate()}</span>
              {day.specialLabel && (
                <span className="calendar-special-info" title={day.specialLabel}>
                  i
                </span>
              )}
            </div>

            {/* Day slots */}
            {day.isClosed ? (
              <div className="calendar-closed-card">
                <span>Zárva</span>
              </div>
            ) : (
              day.slots.map(({ slot, doctors }) => (
                <div key={slot.id} className="calendar-slot-card">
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
                            href={`/orvosaink/${doctorSlug}`}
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
                      <div className="calendar-no-doctor">Még nincs beosztás</div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ))}
      </CalendarGrid>
    </section>
  )
}
