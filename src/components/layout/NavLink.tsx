"use client"

import { animate } from "framer-motion"
import { usePathname } from "next/navigation"
import { useLocale } from "next-intl"
import { useCallback, useEffect, useRef } from "react"

import localization from "@/i18n/localization"
import { useRouter, Link, type Href, type RouterHref } from "@/i18n/routing"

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

function scrollAfterLayout(id: string, onDone: () => void): void {
  // Double rAF ensures the browser has completed at least one full layout pass
  // before we calculate scroll position — prevents stale coordinates from
  // streaming SSR content that's in the DOM but not yet laid out.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      scrollToId(id)
      onDone()
    })
  })
}

function waitForElementAndScroll(id: string): () => void {
  let cancelled = false
  let observer: MutationObserver | null = null
  let timeout: ReturnType<typeof setTimeout> | null = null

  const cleanup = () => {
    cancelled = true
    observer?.disconnect()
    observer = null
    if (timeout) clearTimeout(timeout)
    timeout = null
  }

  const onFound = () => {
    if (cancelled) return
    observer?.disconnect()
    observer = null
    scrollAfterLayout(id, cleanup)
  }

  if (document.getElementById(id)) {
    onFound()
    return cleanup
  }

  observer = new MutationObserver(() => {
    if (document.getElementById(id)) {
      onFound()
    }
  })

  observer.observe(document.body, { childList: true, subtree: true })

  timeout = setTimeout(cleanup, OBSERVER_TIMEOUT)

  return cleanup
}

function stripLocalePrefix(pathname: string, locale: string): string {
  if (locale === localization.defaultLocale) return pathname
  const prefix = `/${locale}`
  if (pathname === prefix) return "/"
  if (pathname.startsWith(prefix + "/")) return pathname.slice(prefix.length)
  return pathname
}

export function NavLink({ item, className, onClick, children }: NavLinkProps) {
  const router = useRouter()
  const locale = useLocale()
  const rawPathname = usePathname()
  const currentPathname = stripLocalePrefix(rawPathname, locale)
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
        router.push(parsed.pathname as unknown as RouterHref, { scroll: false })
      }
    },
    [item.href, currentPathname, router, onClick],
  )

  const parsed = parseHashHref(item.href)
  const isActive = parsed
    ? parsed.pathname !== "/" && currentPathname === parsed.pathname
    : currentPathname === item.href || currentPathname.startsWith(item.href + "/")

  const combinedClassName = [className, isActive ? "is-active" : ""].filter(Boolean).join(" ")

  return (
    <Link
      href={item.href as unknown as Href}
      className={combinedClassName}
      target={item.newTab ? "_blank" : "_self"}
      rel={item.newTab ? "noopener noreferrer" : undefined}
      onClick={handleClick}
    >
      {children}
    </Link>
  )
}
