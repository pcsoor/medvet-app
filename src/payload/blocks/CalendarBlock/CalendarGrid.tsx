"use client"

import { useCallback, useEffect, useRef, useState } from "react"

interface CalendarGridProps {
  dateStrings: string[]
  slotRows: number
  weekOffset: number
  scrollToDate?: string | null
  children: React.ReactNode
}

function getLocalTodayString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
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

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const prevOffset = prevOffsetRef.current
    prevOffsetRef.current = weekOffset

    if (prevOffset === weekOffset) return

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

    const todayString = getLocalTodayString()
    const targetDate = scrollToDate || (dateStrings.includes(todayString) ? todayString : null)
    const targetColumn = targetDate
      ? grid.querySelector<HTMLElement>(`.calendar-day-column[data-date="${targetDate}"]`)
      : null

    if (targetColumn) {
      scrollToColumn(grid, targetColumn)
    } else {
      grid.scrollLeft = 0
    }

    const timer = setTimeout(() => {
      grid.style.transition = ""
      grid.style.opacity = ""
      grid.style.transform = ""
    }, duration)

    return () => clearTimeout(timer)
  }, [weekOffset, scrollToDate, dateStrings, scrollToColumn])

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const todayString = getLocalTodayString()
    const todayColumn = grid.querySelector<HTMLElement>(
      `.calendar-day-column[data-date="${todayString}"]`,
    )

    if (!todayColumn) return

    const marked: Element[] = []

    const header = todayColumn.querySelector(".calendar-day-header")
    if (header) {
      header.classList.add("is-today")
      marked.push(header)
    }

    const slotCards = todayColumn.querySelectorAll(".calendar-slot-card")
    slotCards.forEach((card) => {
      card.classList.add("is-today")
      marked.push(card)
    })

    scrollToColumn(grid, todayColumn)

    return () => {
      marked.forEach((el) => el.classList.remove("is-today"))
    }
  }, [dateStrings, scrollToColumn])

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
