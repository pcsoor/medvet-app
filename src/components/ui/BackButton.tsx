"use client"

import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface BackButtonProps {
  label?: string | null
  url?: string | null
}

export function BackButton({ label = "Vissza", url }: BackButtonProps) {
  const router = useRouter()

  if (url) {
    return (
      <Link href={url} className="back-button">
        <ArrowLeft className="h-5 w-5" />
        <span>{label}</span>
      </Link>
    )
  }

  return (
    <button onClick={() => router.back()} className="back-button">
      <ArrowLeft className="h-5 w-5" />
      <span>{label}</span>
    </button>
  )
}
