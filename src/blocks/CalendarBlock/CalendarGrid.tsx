"use client"

import { useEffect, useRef } from "react"

interface CalendarGridProps {
  dateStrings: string[]
  slotRows: number
  children: React.ReactNode
}

function getLocalTodayString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function CalendarGrid({ dateStrings, slotRows, children }: CalendarGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!gridRef.current) return

    const todayString = getLocalTodayString()
    const todayIndex = dateStrings.indexOf(todayString)

    if (todayIndex === -1) return

    // Apply is-today class to the matching day column's elements
    const columns = gridRef.current.querySelectorAll(".calendar-day-column")
    const todayColumn = columns[todayIndex]

    if (!todayColumn) return

    const header = todayColumn.querySelector(".calendar-day-header")
    if (header) header.classList.add("is-today")

    const slotCards = todayColumn.querySelectorAll(".calendar-slot-card")
    slotCards.forEach((card) => card.classList.add("is-today"))

    // Scroll to today's column on mobile (only within the grid container, not the whole page)
    if (gridRef.current) {
      const gridLeft = gridRef.current.getBoundingClientRect().left
      const columnLeft = todayColumn.getBoundingClientRect().left
      gridRef.current.scrollLeft += columnLeft - gridLeft
    }
  }, [dateStrings])

  return (
    <div
      ref={gridRef}
      className="calendar-grid"
      style={{ "--slot-rows": slotRows } as React.CSSProperties}
    >
      {children}
    </div>
  )
}
