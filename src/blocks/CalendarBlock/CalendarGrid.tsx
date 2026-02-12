"use client"

import { useEffect, useRef } from "react"

interface CalendarGridProps {
  todayIndex: number | null
  slotRows: number
  children: React.ReactNode
}

export function CalendarGrid({ todayIndex, slotRows, children }: CalendarGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (todayIndex === null || !gridRef.current) return

    const columns = gridRef.current.querySelectorAll(".calendar-day-column")
    const todayColumn = columns[todayIndex]

    if (todayColumn) {
      todayColumn.scrollIntoView({ inline: "start", block: "nearest", behavior: "instant" })
    }
  }, [todayIndex])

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
