"use client"

import { useEffect, useSyncExternalStore } from "react"

/**
 * An alternate locale entry is a next-intl `Href`-compatible descriptor: a
 * canonical pathname template (e.g. `/szolgaltatasok/[slug]`) plus the params
 * to fill it. The LocaleSwitcher passes this straight to next-intl's router,
 * which then emits the correctly localized URL.
 */
export type AlternateHref = {
  pathname: string
  params?: Record<string, string>
}

type AlternateLocales = Record<string, AlternateHref>

let current: AlternateLocales = {}
const listeners = new Set<() => void>()

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

function getSnapshot() {
  return current
}

function setAlternates(next: AlternateLocales) {
  current = next
  listeners.forEach((cb) => cb())
}

export function useAlternateLocales() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

/**
 * Server-rendered helper — registers alternate locale hrefs for the locale
 * switcher. Drop into any page that has localized slugs.
 */
export function SetAlternateLocales({ alternates }: { alternates: AlternateLocales }) {
  const serialized = JSON.stringify(alternates)

  useEffect(() => {
    setAlternates(JSON.parse(serialized) as AlternateLocales)
    return () => setAlternates({})
  }, [serialized])

  return null
}
