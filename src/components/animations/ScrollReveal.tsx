"use client"

import { motion, useInView, type Variants } from "framer-motion"
import React, { useRef } from "react"

const revealVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1],
    },
  }),
}

interface ScrollRevealProps {
  children: React.ReactNode
  index?: number
  className?: string
}

/**
 * Scroll-triggered fade-up reveal.
 * Use `index` to stagger siblings entering the viewport together.
 */
export function ScrollReveal({ children, index = 0, className }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-60px 0px" })

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={revealVariants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      custom={index}
    >
      {children}
    </motion.div>
  )
}
