"use client"

import React, { useEffect, useRef } from "react"

interface StickyHeaderProps {
  children: React.ReactNode
}

const STICK_THRESHOLD = 50
const UNSTICK_THRESHOLD = 10

export function StickyHeader({ children }: StickyHeaderProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const isStickyRef = useRef(false)

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    let ticking = false

    const update = () => {
      const y = window.scrollY
      const stuck = isStickyRef.current

      // Hysteresis: require scrolling past STICK_THRESHOLD to shrink,
      // but only un-shrink when scrolled back above UNSTICK_THRESHOLD.
      // This prevents oscillation when scrollY hovers near one value.
      if (!stuck && y > STICK_THRESHOLD) {
        isStickyRef.current = true
        wrapper.classList.add("sticky-header-wrapper--stuck")
      } else if (stuck && y < UNSTICK_THRESHOLD) {
        isStickyRef.current = false
        wrapper.classList.remove("sticky-header-wrapper--stuck")
      }

      ticking = false
    }

    const handleScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }

    // Check initial scroll position
    update()

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <div ref={wrapperRef} className="sticky-header-wrapper">
      {children}
    </div>
  )
}
