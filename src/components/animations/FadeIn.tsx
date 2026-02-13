"use client"

import { motion, type Variants } from "framer-motion"
import React from "react"

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.15,
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1],
    },
  }),
}

interface FadeInProps {
  children: React.ReactNode
  index?: number
  className?: string
}

/**
 * Staggered fade-up animation on mount.
 * Use `index` to control the delay order for sibling elements.
 */
export function FadeIn({ children, index = 0, className }: FadeInProps) {
  return (
    <motion.div
      className={className}
      variants={fadeUpVariants}
      initial="hidden"
      animate="visible"
      custom={index}
    >
      {children}
    </motion.div>
  )
}
