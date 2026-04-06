"use client"

import { usePathname } from "next/navigation"
import React, { useEffect, useRef } from "react"

interface StickyHeaderProps {
  children: React.ReactNode
}

const STICK_THRESHOLD = 50
const UNSTICK_THRESHOLD = 10

export function StickyHeader({ children }: StickyHeaderProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const isStickyRef = useRef(false)
  const pathname = usePathname()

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

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    isStickyRef.current = false
    wrapper.classList.remove("sticky-header-wrapper--stuck")
  }, [pathname])

  return (
    <div ref={wrapperRef} className="sticky-header-wrapper">
      {children}
    </div>
  )
}
