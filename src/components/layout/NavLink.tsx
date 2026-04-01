"use client"

import { animate } from "framer-motion"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { useCallback, useEffect, useRef } from "react"

export type NavItem = {
  id: string
  label: string
  href: string
  newTab: boolean | null
}

type NavLinkProps = {
  item: NavItem
  className?: string
  onClick?: () => void
  children: React.ReactNode
}

const OBSERVER_TIMEOUT = 3000

function getHeaderOffset(): number {
  return (
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-height")) || 0
  )
}

function parseHashHref(href: string): { pathname: string; id: string } | null {
  const hashIndex = href.indexOf("#")
  if (hashIndex === -1) return null
  const pathname = href.slice(0, hashIndex) || "/"
  const id = href.slice(hashIndex + 1)
  if (!id) return null
  return { pathname, id }
}

function scrollToId(id: string): void {
  const element = document.getElementById(id)
  if (!element) return

  const top = element.getBoundingClientRect().top + window.scrollY - getHeaderOffset()

  animate(window.scrollY, top, {
    duration: 0.8,
    ease: [0.32, 0.72, 0, 1],
    onUpdate: (v) => window.scrollTo({ top: v, behavior: "instant" }),
  })
}

function waitForElementAndScroll(id: string): () => void {
  const existing = document.getElementById(id)
  if (existing) {
    scrollToId(id)
    return () => {}
  }

  let observer: MutationObserver | null = null
  let timeout: ReturnType<typeof setTimeout> | null = null

  const cleanup = () => {
    observer?.disconnect()
    observer = null
    if (timeout) clearTimeout(timeout)
    timeout = null
  }

  observer = new MutationObserver(() => {
    if (document.getElementById(id)) {
      cleanup()
      scrollToId(id)
    }
  })

  observer.observe(document.body, { childList: true, subtree: true })

  timeout = setTimeout(cleanup, OBSERVER_TIMEOUT)

  return cleanup
}

export function NavLink({ item, className, onClick, children }: NavLinkProps) {
  const router = useRouter()
  const currentPathname = usePathname()
  const pendingScrollRef = useRef<string | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    return () => {
      cleanupRef.current?.()
    }
  }, [])

  useEffect(() => {
    if (pendingScrollRef.current && currentPathname) {
      const id = pendingScrollRef.current
      pendingScrollRef.current = null
      cleanupRef.current?.()
      cleanupRef.current = waitForElementAndScroll(id)
    }
  }, [currentPathname])

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      const parsed = parseHashHref(item.href)
      if (!parsed) return // Not a hash link — let Next.js handle it normally

      e.preventDefault()
      onClick?.()

      if (currentPathname === parsed.pathname) {
        scrollToId(parsed.id)
      } else {
        cleanupRef.current?.()
        pendingScrollRef.current = parsed.id
        router.push(parsed.pathname, { scroll: false })
      }
    },
    [item.href, currentPathname, router, onClick],
  )

  const parsed = parseHashHref(item.href)
  const isActive = parsed
    ? false
    : currentPathname === item.href || currentPathname.startsWith(item.href + "/")

  const combinedClassName = [className, isActive ? "is-active" : ""].filter(Boolean).join(" ")

  return (
    <Link
      href={item.href}
      className={combinedClassName}
      target={item.newTab ? "_blank" : "_self"}
      rel={item.newTab ? "noopener noreferrer" : undefined}
      onClick={handleClick}
    >
      {children}
    </Link>
  )
}
