import configPromise from "@payload-config"
import { getPayload } from "payload"

import type { TypedLocale, Where } from "payload"

const VISIBLE: Where = {
  or: [{ isVisible: { equals: true } }, { isVisible: { exists: false } }],
}

/**
 * When no document has `slug`, looks for one that listed it among its
 * previousSlugs and returns that document's current slug (to redirect to).
 * Only called on the not-found path, so it costs nothing for normal visits.
 */
export async function findMovedSlug(args: {
  collection: "pages" | "posts" | "services"
  slug: string
  locale: TypedLocale
  onlyVisible?: boolean
}): Promise<string | undefined> {
  const { collection, slug, locale, onlyVisible = false } = args
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection,
    depth: 0,
    limit: 1,
    locale,
    pagination: false,
    select: { slug: true },
    where: {
      and: [{ previousSlugs: { in: [slug.toLowerCase()] } }, ...(onlyVisible ? [VISIBLE] : [])],
    },
  })

  const current = result.docs[0]?.slug
  return typeof current === "string" && current && current !== slug ? current : undefined
}
