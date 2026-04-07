"use client"

import Image from "next/image"
import { usePathname } from "next/navigation"
import React from "react"

import { Link } from "@/i18n/routing"

interface LogoLinkProps {
  url: string
  alt: string
}

export function LogoLink({ url, alt }: LogoLinkProps) {
  const pathname = usePathname()
  const isEnglish = pathname.startsWith("/en")
  const homeHref = isEnglish ? "/en" : "/"

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === homeHref) {
      e.preventDefault()
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      })
    }
  }

  return (
    <Link href={homeHref} onClick={handleLogoClick}>
      <Image src={url} alt={alt} width={180} height={60} priority />
    </Link>
  )
}
