"use client"

import Image from "next/image"
import React from "react"

import { Link, usePathname } from "@/i18n/routing"

interface LogoLinkProps {
  url: string
  alt: string
}

export function LogoLink({ url, alt }: LogoLinkProps) {
  const pathname = usePathname()

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      e.preventDefault()
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      })
    }
  }

  return (
    <Link href="/" onClick={handleLogoClick}>
      <Image src={url} alt={alt} width={180} height={60} priority />
    </Link>
  )
}
