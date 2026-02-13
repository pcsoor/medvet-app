"use client"

import { animate, type AnimationPlaybackControls } from "framer-motion"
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
  onClick?: () => void
  children: React.ReactNode
}

/** Extra gap (px) between the header bottom edge and the scroll target */
const SCROLL_GAP = 20

/** Max time (ms) to wait for the target element to appear after navigation */
const OBSERVER_TIMEOUT = 3000

/**
 * Returns the current height of the sticky header, or 0 if not found.
 */
function getHeaderHeight(): number {
  const header = document.querySelector(".sticky-header-wrapper")
  return header ? header.getBoundingClientRect().height : 0
}

/**
 * Parses a hash-based href like "/#services" or "#services".
 * Returns null if the href does not contain a hash with an id.
 */
function parseHashHref(href: string): { pathname: string; id: string } | null {
  const hashIndex = href.indexOf("#")
  if (hashIndex === -1) return null
  const pathname = href.slice(0, hashIndex) || "/"
  const id = href.slice(hashIndex + 1)
  if (!id) return null
  return { pathname, id }
}

/** Active scroll animation — stored so it can be cancelled on user interaction. */
let activeAnimation: AnimationPlaybackControls | null = null

function cancelActiveAnimation() {
  if (activeAnimation) {
    activeAnimation.stop()
    activeAnimation = null
  }
}

/**
 * Smoothly scrolls to the element with the given id using Framer Motion.
 * Cancels automatically if the user scrolls manually mid-animation.
 */
function scrollToId(id: string): void {
  const element = document.getElementById(id)
  if (!element) return

  cancelActiveAnimation()

  const top = element.getBoundingClientRect().top + window.scrollY - getHeaderHeight() - SCROLL_GAP

  // Cancel animation if the user scrolls manually
  const onUserScroll = () => cancelActiveAnimation()
  window.addEventListener("wheel", onUserScroll, { once: true, passive: true })
  window.addEventListener("touchstart", onUserScroll, { once: true, passive: true })

  activeAnimation = animate(window.scrollY, top, {
    duration: 0.8,
    ease: [0.32, 0.72, 0, 1],
    onUpdate: (v) => window.scrollTo(0, v),
    onComplete: () => {
      activeAnimation = null
      window.removeEventListener("wheel", onUserScroll)
      window.removeEventListener("touchstart", onUserScroll)
    },
  })
}

/**
 * Watches the DOM for an element with the given id to appear, then scrolls to it.
 * Uses MutationObserver (event-driven) instead of polling — zero CPU cost while
 * waiting, and reacts instantly when the element is added to the DOM.
 * Falls back to a timeout so it never leaks if the element never appears.
 */
function waitForElementAndScroll(id: string): () => void {
  // Element might already be in the DOM (fast navigation / prefetch)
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

  // Safety net: stop observing after OBSERVER_TIMEOUT
  timeout = setTimeout(cleanup, OBSERVER_TIMEOUT)

  return cleanup
}

export function NavLink({ item, onClick, children }: NavLinkProps) {
  const router = useRouter()
  const currentPathname = usePathname()
  const pendingScrollRef = useRef<{ pathname: string; id: string } | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)

  // Clean up any pending observer on unmount
  useEffect(() => {
    return () => {
      cleanupRef.current?.()
    }
  }, [])

  // When the pathname changes and matches the pending navigation target, scroll
  useEffect(() => {
    const pending = pendingScrollRef.current
    if (pending && currentPathname === pending.pathname) {
      pendingScrollRef.current = null
      cleanupRef.current?.()
      cleanupRef.current = waitForElementAndScroll(pending.id)
    }
  }, [currentPathname])

  const isActive = !item.href.includes("#") && currentPathname === item.href

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      const parsed = parseHashHref(item.href)
      if (!parsed) return // Not a hash link — let Next.js handle it normally

      e.preventDefault()
      onClick?.()

      if (currentPathname === parsed.pathname) {
        // Already on the right page — just scroll
        scrollToId(parsed.id)
      } else {
        // Navigate to the page first, then wait for the element after it renders
        cleanupRef.current?.()
        pendingScrollRef.current = { pathname: parsed.pathname, id: parsed.id }
        router.push(parsed.pathname, { scroll: false })
      }
    },
    [item.href, currentPathname, router, onClick],
  )

  return (
    <Link
      href={item.href}
      target={item.newTab ? "_blank" : undefined}
      rel={item.newTab ? "noopener noreferrer" : undefined}
      onClick={handleClick}
      aria-current={isActive ? "page" : undefined}
    >
      {children}
    </Link>
  )
}
