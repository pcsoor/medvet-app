"use client"

import { Globe, ChevronDown } from "lucide-react"
import { useLocale } from "next-intl"
import { useState, useRef, useEffect } from "react"

import { useAlternateLocales } from "@/contexts/AlternateLocales"
import localization from "@/i18n/localization"
import { usePathname, useRouter, type Href } from "@/i18n/routing"

export function LocaleSwitcher() {
  const router = useRouter()
  const pathname = usePathname()
  const locale = useLocale()
  const alternates = useAlternateLocales()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const currentLocale = localization.locales.find((l) => l.code === locale)

  function switchLocale(newLocale: string) {
    // When we have an alternate Href (localized slug), hand it to the router
    // as `{pathname, params}` so next-intl can emit the correctly localized
    // URL segment. Otherwise, fall back to the current canonical pathname —
    // good enough for routes without localized slugs.
    const target = (alternates[newLocale] ?? pathname) as unknown as Href
    router.replace(target, { locale: newLocale, scroll: false })
    setOpen(false)
  }

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="locale-switcher" ref={ref}>
      <Globe className="locale-switcher__globe" />
      <button className="locale-switcher__trigger" onClick={() => setOpen((o) => !o)}>
        {currentLocale?.label[locale as keyof typeof currentLocale.label]}
        <ChevronDown
          className={`locale-switcher__chevron ${open ? "locale-switcher__chevron--open" : ""}`}
        />
      </button>
      {open && (
        <ul className="locale-switcher__dropdown">
          {localization.locales.map((l) => (
            <li key={l.code}>
              <button
                className={`locale-switcher__option ${l.code === locale ? "locale-switcher__option--active" : ""}`}
                onClick={() => switchLocale(l.code)}
              >
                {l.label[locale as keyof typeof l.label]}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
