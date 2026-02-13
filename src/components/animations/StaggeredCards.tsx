"use client"

import React, { useEffect, useRef } from "react"

interface StaggeredCardsProps {
  children: React.ReactNode
  className?: string
}

/**
 * Wraps a list of cards and staggers their entrance when scrolled into view.
 * Uses Intersection Observer + CSS classes to avoid heavy JS animation libraries
 * on the server/client boundary.
 */
export function StaggeredCards({ children, className }: StaggeredCardsProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = ref.current
    if (!container) return

    const items = Array.from(container.children) as HTMLElement[]

    // Set initial hidden state via inline styles (avoids flash of unstyled content)
    items.forEach((item) => {
      item.style.opacity = "0"
      item.style.transform = "translateY(30px)"
      item.style.transition =
        "opacity 0.5s cubic-bezier(0.25, 0.1, 0.25, 1), transform 0.5s cubic-bezier(0.25, 0.1, 0.25, 1)"
    })

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          items.forEach((item, i) => {
            setTimeout(() => {
              item.style.opacity = "1"
              item.style.transform = "translateY(0)"
            }, i * 100)
          })
          observer.disconnect()
        }
      },
      { threshold: 0.1, rootMargin: "-60px 0px" },
    )

    observer.observe(container)

    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
