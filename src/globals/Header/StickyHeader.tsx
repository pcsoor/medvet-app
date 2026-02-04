"use client"

import React, { useEffect, useState } from "react"

interface StickyHeaderProps {
  children: React.ReactNode
}

export function StickyHeader({ children }: StickyHeaderProps) {
  const [isSticky, setIsSticky] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 50)
    }

    handleScroll()

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <div className={`sticky-header-wrapper ${isSticky ? "sticky-header-wrapper--stuck" : ""}`}>
      {children}
    </div>
  )
}
