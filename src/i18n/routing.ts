import { createNavigation } from "next-intl/navigation"
import { defineRouting } from "next-intl/routing"

import localization from "./localization"

import type { ComponentProps } from "react"

export const routing = defineRouting({
  locales: localization.locales.map((locale) => locale.code),
  defaultLocale: localization.defaultLocale,
  localePrefix: "as-needed",
  localeDetection: false,
  localeCookie: {
    maxAge: 31536000,
    sameSite: "lax",
  },
  // Declared pathnames are the canonical internal route templates (the folder
  // names under app/(frontend)/[locale]). Objects define the URL segment that
  // is actually shown to the user per-locale.
  pathnames: {
    "/": "/",
    "/[slug]": "/[slug]",
    "/aktualitasok/[slug]": {
      hu: "/aktualitasok/[slug]",
      en: "/news/[slug]",
    },
    "/orvosaink/[slug]": {
      hu: "/orvosaink/[slug]",
      en: "/doctors/[slug]",
    },
    "/szolgaltatasok/[slug]": {
      hu: "/szolgaltatasok/[slug]",
      en: "/services/[slug]",
    },
  },
})

export const { Link, redirect, usePathname, useRouter } = createNavigation(routing)

export type Locale = (typeof routing.locales)[number]

/**
 * The `href` prop type accepted by next-intl's typed Link. Useful for
 * asserting that a runtime-computed value (e.g. from the CMS) should be
 * treated as a valid href without falling back to `any`.
 */
export type Href = ComponentProps<typeof Link>["href"]
