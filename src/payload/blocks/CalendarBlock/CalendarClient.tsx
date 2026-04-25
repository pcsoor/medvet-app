"use client"

import { useQuery } from "@tanstack/react-query"
import { Clock, Loader2 } from "lucide-react"
import { useState } from "react"

import { CalendarGrid } from "./CalendarGrid"
import { WeekNavigation } from "./WeekNavigation"

import { Link } from "@/i18n/routing"
import { CalendarApiResponse } from "@/types/calendar"

interface CalendarClientProps {
  locale: string
  scrollToDate?: string | null
}

export function CalendarClient({ locale, scrollToDate }: CalendarClientProps) {
  const [weekOffset, setWeekOffset] = useState(0)

  const { data, isLoading, isError } = useQuery<CalendarApiResponse>({
    queryKey: ["calendar", weekOffset, locale],
    queryFn: async () => {
      const res = await fetch(`/api/calendar?offset=${weekOffset}&locale=${locale}`)
      if (!res.ok) throw new Error("Failed to fetch calendar data")
      return res.json()
    },
    placeholderData: (previousData) => previousData,
  })

  if (isLoading && !data) {
    return (
      <section className="calendar-section flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin" size={32} />
      </section>
    )
  }

  if (isError) {
    return (
      <section className="calendar-section">
        {data?.navLabels.errorLabel ?? "Hiba történt a naptár betöltésekor."}
      </section>
    )
  }

  const { days, needsBothRows, maxSlots, weekRange, navLabels } = data!
  const isCurrentWeek = weekOffset === 0
  const dateStrings = days.map((day) => day.dateString)

  const daySlotGrids = days.map((day) => {
    if (day.isClosed) return null
    if (!needsBothRows) return day.slots

    const morning = day.slots.filter(({ slot }) => slot.openingHour < 12)
    const afternoon = day.slots.filter(({ slot }) => slot.openingHour >= 12)

    return [morning.length > 0 ? morning[0] : null, afternoon.length > 0 ? afternoon[0] : null]
  })

  return (
    <section className="calendar-section">
      <WeekNavigation
        weekRange={weekRange}
        isCurrentWeek={isCurrentWeek}
        currentOffset={weekOffset}
        labels={navLabels}
        onNext={() => setWeekOffset((prev) => prev + 1)}
        onPrev={() => setWeekOffset((prev) => prev - 1)}
        onToday={() => setWeekOffset(0)}
        isLoading={isLoading}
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
            <span className="calendar-row-label">{navLabels.morningLabel}</span>
            <span className="calendar-row-label is-afternoon">{navLabels.afternoonLabel}</span>
          </div>
        )}

        {days.map((day, dayIndex) => {
          const grid = daySlotGrids[dayIndex]

          return (
            <div key={day.dateString} className="calendar-day-column" data-date={day.dateString}>
              <div className={`calendar-day-header${day.specialLabel ? " is-special" : ""}`}>
                <span className="calendar-day-name">{day.dayName}</span>
                <span className="calendar-day-date">{day.dateDay}</span>
                {day.specialLabel && (
                  <span className="calendar-special-info" title={day.specialLabel}>
                    i
                  </span>
                )}
              </div>

              {day.isClosed ? (
                <div className="calendar-closed-card">
                  <span>{navLabels.closedLabel}</span>
                </div>
              ) : (
                grid?.map((cell, cellIndex) => {
                  const isAfternoon = needsBothRows && cellIndex === 1
                  if (!cell) {
                    return (
                      <div
                        key={`spacer-${cellIndex}`}
                        className={`calendar-slot-card is-empty${isAfternoon ? " is-afternoon" : ""}`}
                      >
                        <span className="calendar-slot-time">
                          {isAfternoon ? navLabels.afternoonLabel : navLabels.morningLabel}
                        </span>
                        <span className="calendar-no-shift-text">{navLabels.noScheduleLabel}</span>
                      </div>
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
                          const doctorSlug = doctor.slug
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
                          <span className="calendar-no-shift-text">
                            {navLabels.noScheduleLabel}
                          </span>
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
