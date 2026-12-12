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

export const { Link, permanentRedirect, redirect, usePathname, useRouter } =
  createNavigation(routing)

export type Locale = (typeof routing.locales)[number]

export type Href = ComponentProps<typeof Link>["href"]

export type RouterHref = Parameters<ReturnType<typeof useRouter>["replace"]>[0]
