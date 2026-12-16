"use client"

import { usePathname } from "next/navigation"
import React, { useEffect, useRef } from "react"

interface StickyHeaderProps {
  children: React.ReactNode
}

const STICK_THRESHOLD = 50
const UNSTICK_THRESHOLD = 10
const STUCK_CLASS = "sticky-header-wrapper--stuck"

// The wrapper is position: sticky, so its height is part of the page layout.
// The stuck state shrinks the header; if the wrapper shrank with it, everything
// below would jump up (reported by Sentry as layout shift on the footer and nav).
// Keep the wrapper at its full height while stuck and only shrink the header itself.
function stick(wrapper: HTMLDivElement) {
  wrapper.style.height = `${wrapper.offsetHeight}px`
  wrapper.classList.add(STUCK_CLASS)
}

function unstick(wrapper: HTMLDivElement) {
  wrapper.classList.remove(STUCK_CLASS)
  wrapper.style.height = ""
}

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
        stick(wrapper)
      } else if (stuck && y < UNSTICK_THRESHOLD) {
        isStickyRef.current = false
        unstick(wrapper)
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
    unstick(wrapper)
  }, [pathname])

  return (
    <div ref={wrapperRef} className="sticky-header-wrapper">
      {children}
    </div>
  )
}
