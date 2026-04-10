"use client"

import { useEffect, useRef } from "react"

export function AvailabilityGrid({ children }: { children: React.ReactNode }) {
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const activeDay = grid.querySelector<HTMLElement>(".is-today")
    if (!activeDay) return

    activeDay.scrollIntoView({ inline: "center", block: "nearest" })
  }, [])

  return (
    <div ref={gridRef} className="doctor-profile__availability-grid">
      {children}
    </div>
  )
}
