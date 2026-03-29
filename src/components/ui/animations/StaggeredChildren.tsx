"use client"

import React, { useEffect, useRef } from "react"

const animatedLists = new Set<string>()

interface StaggeredCardsProps {
  children: React.ReactNode
  className?: string
  animationId: string
}

export function StaggeredChildren({ children, className, animationId }: StaggeredCardsProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = ref.current
    if (!container) return

    const items = Array.from(container.children) as HTMLElement[]

    if (animatedLists.has(animationId)) {
      items.forEach((item) => {
        item.style.opacity = "1"
        item.style.transform = "translateY(0)"
        item.style.transition = "none"
      })
      return
    }

    items.forEach((item) => {
      item.style.opacity = "0"
      item.style.transform = "translateY(30px)"
      item.style.transition =
        "opacity 0.5s cubic-bezier(0.25, 0.1, 0.25, 1), transform 0.5s cubic-bezier(0.25, 0.1, 0.25, 1)"
    })

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          animatedLists.add(animationId)

          items.forEach((item, i) => {
            setTimeout(() => {
              item.style.opacity = "1"
              item.style.transform = "translateY(0)"
            }, i * 100)
          })
          observer.disconnect()
        }
      },
      { threshold: 0, rootMargin: "0px 0px" },
    )

    observer.observe(container)

    return () => observer.disconnect()
  }, [animationId])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
