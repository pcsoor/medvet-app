"use client"

import { TZDate } from "@date-fns/tz"
import { addWeeks, format, startOfWeek } from "date-fns"
import { useCallback, useEffect, useRef, useState } from "react"

interface CalendarGridProps {
  dateStrings: string[]
  slotRows: number
  weekOffset: number
  scrollToDate?: string | null
  children: React.ReactNode
}

const CLINIC_TIMEZONE = "Europe/Budapest"

function getClinicTodayString(): string {
  return format(new TZDate(new Date(), CLINIC_TIMEZONE), "yyyy-MM-dd")
}

function getMondayOfWeek(offset: number): string {
  return format(
    addWeeks(startOfWeek(new TZDate(new Date(), CLINIC_TIMEZONE), { weekStartsOn: 1 }), offset),
    "yyyy-MM-dd",
  )
}

export function CalendarGrid({
  dateStrings,
  slotRows,
  weekOffset,
  scrollToDate,
  children,
}: CalendarGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const prevOffsetRef = useRef(weekOffset)
  const hasInitialScrolled = useRef(false)
  const scrollPendingRef = useRef<number | null>(null)
  const [activeDay, setActiveDay] = useState(0)

  const updateActiveDay = useCallback(() => {
    const grid = gridRef.current
    if (!grid) return

    const scrollLeft = grid.scrollLeft
    const scrollWidth = grid.scrollWidth - grid.clientWidth

    if (scrollWidth <= 0) return

    const index = Math.round((scrollLeft / scrollWidth) * (dateStrings.length - 1))
    setActiveDay(Math.max(0, Math.min(dateStrings.length - 1, index)))
  }, [dateStrings.length])

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    grid.addEventListener("scroll", updateActiveDay, { passive: true })
    return () => grid.removeEventListener("scroll", updateActiveDay)
  }, [updateActiveDay])

  const scrollToColumn = useCallback((grid: HTMLElement, column: HTMLElement) => {
    const gridLeft = grid.getBoundingClientRect().left
    const columnLeft = column.getBoundingClientRect().left
    grid.scrollLeft += columnLeft - gridLeft
  }, [])

  // Animation only — no scroll logic, no dateStrings dependency
  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const prevOffset = prevOffsetRef.current
    prevOffsetRef.current = weekOffset

    if (prevOffset === weekOffset) return
    console.log("1. animation fired, weekOffset:", weekOffset)

    const direction = weekOffset > prevOffset ? 1 : -1
    const slideDistance = direction * 40

    grid.style.transition = "none"
    grid.style.opacity = "0"
    grid.style.transform = `translateX(${slideDistance}px)`

    grid.getBoundingClientRect()

    const duration = 350
    grid.style.transition = `opacity ${duration}ms ease, transform ${duration}ms ease`
    grid.style.opacity = "1"
    grid.style.transform = "translateX(0)"

    scrollPendingRef.current = weekOffset

    const timer = setTimeout(() => {
      grid.style.transition = ""
      grid.style.opacity = ""
      grid.style.transform = ""
    }, duration)

    return () => clearTimeout(timer)
  }, [weekOffset])

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const todayString = getClinicTodayString()
    const todayColumn = grid.querySelector<HTMLElement>(
      `.calendar-day-column[data-date="${todayString}"]`,
    )

    const marked: Element[] = []
    if (todayColumn) {
      const header = todayColumn.querySelector(".calendar-day-header")
      if (header) {
        header.classList.add("is-today")
        marked.push(header)
      }
      todayColumn.querySelectorAll(".calendar-slot-card").forEach((card) => {
        card.classList.add("is-today")
        marked.push(card)
      })
    }

    if (
      scrollPendingRef.current !== null &&
      scrollPendingRef.current === weekOffset &&
      dateStrings[0] === getMondayOfWeek(weekOffset)
    ) {
      scrollPendingRef.current = null
      const targetDate = scrollToDate || (dateStrings.includes(todayString) ? todayString : null)
      const targetColumn = targetDate
        ? grid.querySelector<HTMLElement>(`.calendar-day-column[data-date="${targetDate}"]`)
        : null

      if (targetColumn) {
        scrollToColumn(grid, targetColumn)
      } else {
        grid.scrollLeft = 0
      }
    } else if (!hasInitialScrolled.current) {
      if (todayColumn) scrollToColumn(grid, todayColumn)
      hasInitialScrolled.current = true
    }

    return () => {
      marked.forEach((el) => el.classList.remove("is-today"))
    }
  }, [dateStrings, weekOffset, scrollToDate, scrollToColumn])

  return (
    <>
      <div
        ref={gridRef}
        className="calendar-grid"
        style={{ "--slot-rows": slotRows } as React.CSSProperties}
      >
        {children}
      </div>
      <div className="calendar-dots" aria-hidden="true">
        {dateStrings.map((date, i) => (
          <span key={date} className={`calendar-dot${i === activeDay ? " is-active" : ""}`} />
        ))}
      </div>
    </>
  )
}
