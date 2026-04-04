import { createNavigation } from "next-intl/navigation"
import { defineRouting } from "next-intl/routing"

import localization from "./localization"

export const routing = defineRouting({
  locales: localization.locales.map((locale) => locale.code),
  defaultLocale: localization.defaultLocale,
  localePrefix: "as-needed",
  localeDetection: false,
  localeCookie: {
    maxAge: 31536000,
    sameSite: "lax",
  },
})

export const { Link, redirect, usePathname, useRouter } = createNavigation(routing)

export type Locale = (typeof routing.locales)[number]
