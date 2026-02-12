import { Clock, CalendarDays } from "lucide-react"
import Link from "next/link"
import { getPayload } from "payload"

import {
  getCalendarEventsForWeek,
  parseClinicShift,
  getWeekRange,
  formatWeekRange,
} from "@/lib/googleCalendar"
import { DaySchedule, SlotWithDoctors, TimeSlot, DoctorInSlot } from "@/types/calendar"
import configPromise from "@payload-config"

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

/**
 * Format date as YYYY-MM-DD in local timezone (not UTC)
 */
function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export default async function CalendarBlock({ weekOffset = 0 }: CalendarBlockProps) {
  const payload = await getPayload({ config: configPromise })

  // Fetch business hours
  const businessHours = await payload.findGlobal({ slug: "business-hours" })

  // Fetch calendar events for the week
  const events = await getCalendarEventsForWeek(weekOffset)

  // Fetch doctor profiles (sorted by sortOrder)
  const { docs: doctorProfiles } = await payload.find({
    collection: "doctors",
    limit: 50,
    sort: "sortOrder",
  })

  // Get week range info
  const { start: weekStart, end: weekEnd } = getWeekRange(weekOffset)
  const weekRange = formatWeekRange(weekStart, weekEnd)
  const isCurrentWeek = weekOffset === 0

  // Get today's date string for comparison (using local timezone)
  const today = new Date()
  const todayString = formatLocalDate(today)

  // Build the weekly schedule
  const days: DaySchedule[] = DAY_NAMES.map((dayName, index) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + index)
    const dateString = formatLocalDate(date)

    // Find business hours for this day
    const dayKey = Object.keys(DAY_MAP).find((key) => DAY_MAP[key] === index) || ""
    const dayHours = businessHours.days?.find((d) => d.day === dayKey)
    const isClosed = dayHours?.closed ?? true

    // Get slots from business hours
    const slots: SlotWithDoctors[] = []

    if (!isClosed && dayHours?.slots) {
      for (const slotData of dayHours.slots) {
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

          // Skip events without a valid time pattern (e.g., "Pisti szabadság")
          if (!parsed) continue

          // Check if any of the doctor's time ranges overlap with this slot
          const shiftOverlapsSlot = parsed.timeRanges.some(
            (range) => range.startHour < slot.closingHour && range.endHour > slot.openingHour,
          )

          if (shiftOverlapsSlot) {
            const profile = doctorProfiles.find(
              (p) => p.shortName?.toLowerCase() === parsed.name.toLowerCase(),
            )

            // Avoid duplicates
            if (!doctorsInSlot.some((d) => d.shortName === parsed.name)) {
              doctorsInSlot.push({
                name: profile?.fullName || parsed.name,
                shortName: parsed.name,
                position: profile?.position || "Állatorvos",
                fullProfile: profile || null,
                sortOrder: profile?.sortOrder ?? 999,
              })
            }
          }
        }

        // Sort doctors by their sortOrder
        doctorsInSlot.sort((a, b) => a.sortOrder - b.sortOrder)

        slots.push({ slot, doctors: doctorsInSlot })
      }
    }

    return {
      dayName,
      dayNameShort: dayName.slice(0, 3),
      date,
      dateString,
      isToday: dateString === todayString,
      isClosed,
      slots,
    }
  })

  // Get the maximum number of slots across all days to determine grid rows
  const maxSlots = Math.max(...days.map((day) => (day.isClosed ? 1 : day.slots.length)), 1)

  // Build a unified slot structure for row-based rendering
  // Each row contains the slot for all 7 days at that slot index
  const slotRows: Array<Array<{ day: DaySchedule; slotData: SlotWithDoctors | null }>> = []
  for (let slotIndex = 0; slotIndex < maxSlots; slotIndex++) {
    const row = days.map((day) => ({
      day,
      slotData: day.isClosed ? null : day.slots[slotIndex] || null,
    }))
    slotRows.push(row)
  }

  return (
    <section className="calendar-section">
      <WeekNavigation
        weekRange={weekRange}
        isCurrentWeek={isCurrentWeek}
        currentOffset={weekOffset}
      />

      <div className="calendar-grid" style={{ "--slot-rows": maxSlots } as React.CSSProperties}>
        {days.map((day) => (
          <div key={day.dateString} className="calendar-day-column">
            {/* Day header with name and date */}
            <div className={`calendar-day-header ${day.isToday ? "is-today" : ""}`}>
              <span className="calendar-day-name">{day.dayName}</span>
              <span className="calendar-day-date">{day.date.getDate()}</span>
            </div>

            {/* Day slots */}
            {day.isClosed ? (
              <div className="calendar-closed-card">
                <span>Zárva</span>
              </div>
            ) : (
              day.slots.map(({ slot, doctors }) => (
                <div
                  key={slot.id}
                  className={`calendar-slot-card ${day.isToday ? "is-today" : ""}`}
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
                      <div className="calendar-no-doctor">Nincs rendelés</div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ))}
      </div>

      <div className="calendar-footer">
        <Link href="/kapcsolat" className="calendar-booking-button">
          <CalendarDays size={20} />
          Időpontfoglalás
        </Link>
      </div>
    </section>
  )
}
