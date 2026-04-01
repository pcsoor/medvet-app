"use client"

import { useEffect } from "react"

export default function ScrollHandler() {
  useEffect(() => {
    const hash = window.location.hash

    if (hash) {
      setTimeout(() => {
        const targetElement = document.querySelector(hash)
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: "smooth" })
        }
      }, 100)
    }
  }, [])

  return null
}
