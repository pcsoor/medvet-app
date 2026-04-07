import configPromise from "@payload-config"
import { getPayload, TypedLocale, CollectionSlug } from "payload"

import type { AlternateHref } from "@/contexts/AlternateLocales"

import localization from "@/i18n/localization"

/**
 * For a localized document, fetch the slug in every other locale and build
 * a map of locale -> next-intl Href descriptor. The pathname is the
 * *canonical* internal template (as declared in `routing.pathnames`) — the
 * next-intl router will translate that template to the localized URL segment
 * at navigation time.
 *
 * @example
 *   await getDocAlternates({
 *     collection: "services",
 *     id: service.id,
 *     currentLocale: locale,
 *     pathname: "/szolgaltatasok/[slug]",
 *   })
 */
export async function getDocAlternates({
  collection,
  id,
  currentLocale,
  pathname,
}: {
  collection: CollectionSlug
  id: string | number
  currentLocale: TypedLocale
  pathname: string
}): Promise<Record<string, AlternateHref>> {
  const payload = await getPayload({ config: configPromise })
  const otherLocales = localization.locales.map((l) => l.code).filter((l) => l !== currentLocale)

  const alternates: Record<string, AlternateHref> = {}
  await Promise.all(
    otherLocales.map(async (otherLocale) => {
      const alt = await payload.findByID({
        collection,
        id,
        locale: otherLocale as TypedLocale,
        depth: 0,
        select: { slug: true },
      })
      if (alt && typeof (alt as { slug?: unknown }).slug === "string") {
        alternates[otherLocale] = {
          pathname,
          params: { slug: (alt as { slug: string }).slug },
        }
      }
    }),
  )
  return alternates
}
