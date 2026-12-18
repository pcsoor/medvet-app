import configPromise from "@payload-config"
import { unstable_cache } from "next/cache"
import { getPayload } from "payload"
import { cache } from "react"

import type { DataFromGlobalSlug, GlobalSlug, TypedLocale } from "payload"

import { CONTENT_CACHE_TAG } from "@/payload/hooks/revalidateContentCache"

// Cached between requests and cleared whenever content is saved in the admin
// (see withCollectionCacheRevalidation / withGlobalCacheRevalidation).
// The hourly revalidate is only a safety net.
const findGlobalAcrossRequests = unstable_cache(
  async (slug: GlobalSlug, locale: TypedLocale, depth: number | null) => {
    const payload = await getPayload({ config: configPromise })
    return payload.findGlobal({ slug, locale, ...(depth === null ? {} : { depth }) })
  },
  ["payload-global"],
  { tags: [CONTENT_CACHE_TAG], revalidate: 3600 },
)

// React `cache()` memoizes per server request and compares arguments with
// Object.is, so the arguments are kept as primitives (not an options object).
const findGlobalOncePerRequest = cache(
  (slug: GlobalSlug, locale: TypedLocale, depth: number | undefined) =>
    findGlobalAcrossRequests(slug, locale, depth ?? null),
)

/**
 * Fetches a Payload global from the cache, or at most once per request on a miss.
 *
 * Header, Footer, TopBar, the layout and several blocks all read the same
 * globals (contact, site-labels, business-hours, ...). Calling
 * `payload.findGlobal` directly in each of them ran the same MongoDB query
 * several times per page render (reported by Sentry as an N+1 query).
 *
 * Results are also cached between requests; saving anything in the admin
 * clears the cache, so edits still show up on the next page load.
 */
export function getCachedGlobal<TSlug extends GlobalSlug>(args: {
  slug: TSlug
  locale: TypedLocale
  depth?: number
}): Promise<DataFromGlobalSlug<TSlug>> {
  return findGlobalOncePerRequest(args.slug, args.locale, args.depth) as Promise<
    DataFromGlobalSlug<TSlug>
  >
}
