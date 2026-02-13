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

    const handleScroll = () => {
      const y = window.scrollY
      const stuck = isStickyRef.current

      if (!stuck && y > STICK_THRESHOLD) {
        isStickyRef.current = true
        wrapper.classList.add("sticky-header-wrapper--stuck")
      } else if (stuck && y < UNSTICK_THRESHOLD) {
        isStickyRef.current = false
        wrapper.classList.remove("sticky-header-wrapper--stuck")
      }
    }

    handleScroll()

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <div ref={wrapperRef} className="sticky-header-wrapper">
      {children}
    </div>
  )
}
