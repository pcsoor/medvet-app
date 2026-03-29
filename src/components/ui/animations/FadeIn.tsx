"use client"

import React from "react"

interface FadeInProps {
  children: React.ReactNode
  index?: number
  className?: string
}

export function FadeIn({ children, index = 0, className }: FadeInProps) {
  return (
    <div
      className={`fade-in${className ? ` ${className}` : ""}`}
      style={{ "--fade-index": index } as React.CSSProperties}
    >
      {children}
    </div>
  )
}
