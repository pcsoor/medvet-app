"use client"

import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import { NavLink } from "@/components/layout/NavLink"

interface BackButtonProps {
  label?: string | null
  url?: string | null
}

export function BackButton({ label = "Vissza", url }: BackButtonProps) {
  const router = useRouter()

  if (url) {
    return (
      <NavLink
        item={{ id: "back-button", label: label || "Vissza", href: url, newTab: null }}
        className="back-button"
      >
        <ArrowLeft className="h-5 w-5" />
        <span>{label}</span>
      </NavLink>
    )
  }

  return (
    <button onClick={() => router.back()} className="back-button">
      <ArrowLeft className="h-5 w-5" />
      <span>{label}</span>
    </button>
  )
}
