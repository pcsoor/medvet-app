"use client"

import { useEffect, useRef } from "react"

interface CalendarGridProps {
  dateStrings: string[]
  slotRows: number
  weekOffset: number
  children: React.ReactNode
}

function getLocalTodayString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function CalendarGrid({ dateStrings, slotRows, weekOffset, children }: CalendarGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const prevOffsetRef = useRef(weekOffset)

  // Slide transition on week change
  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const prevOffset = prevOffsetRef.current
    prevOffsetRef.current = weekOffset

    // Skip animation on initial mount
    if (prevOffset === weekOffset) return

    const direction = weekOffset > prevOffset ? 1 : -1
    const slideDistance = direction * 40

    // Start: offset + transparent
    grid.style.transition = "none"
    grid.style.opacity = "0"
    grid.style.transform = `translateX(${slideDistance}px)`

    // Force reflow so the starting state applies before the transition
    grid.getBoundingClientRect()

    // Animate to final position
    grid.style.transition = "opacity 0.35s ease, transform 0.35s ease"
    grid.style.opacity = "1"
    grid.style.transform = "translateX(0)"

    const handleEnd = () => {
      grid.style.transition = ""
      grid.style.opacity = ""
      grid.style.transform = ""
    }

    grid.addEventListener("transitionend", handleEnd, { once: true })
    return () => grid.removeEventListener("transitionend", handleEnd)
  }, [weekOffset])

  // Highlight today + scroll to today on mobile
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
