import { notFound } from "next/navigation"
import { hasLocale } from "next-intl"

import { routing } from "./routing"

import type { TypedLocale } from "payload"

/**
 * Responds with a 404 when the `[locale]` route param is not a supported locale.
 *
 * The middleware matcher skips paths that contain a dot, so requests such as
 * `/%00.env` reach the `[locale]` routes with `locale = "\0.env"`. Without this
 * check that value is passed to Payload as a locale, and MongoDB rejects the
 * generated `slug.<locale>` key with a BSONError (500 instead of 404).
 *
 * Call it before any Payload query in pages, layouts and generateMetadata.
 */
export function assertLocale(locale: string): asserts locale is TypedLocale {
  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }
}
