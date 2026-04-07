"use client"

import { useEffect, useSyncExternalStore } from "react"

type AlternateLocales = Record<string, string>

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
 * Client component — registers alternate locale paths for the locale switcher.
 * Drop into any page that has localized slugs.
 */
export function SetAlternateLocales({ alternates }: { alternates: AlternateLocales }) {
  const serialized = JSON.stringify(alternates)

  useEffect(() => {
    setAlternates(JSON.parse(serialized) as AlternateLocales)
    return () => setAlternates({})
  }, [serialized])

  return null
}
