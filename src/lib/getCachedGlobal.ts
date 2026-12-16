import configPromise from "@payload-config"
import { getPayload } from "payload"
import { cache } from "react"

import type { DataFromGlobalSlug, GlobalSlug, TypedLocale } from "payload"

// React `cache()` memoizes per server request and compares arguments with
// Object.is, so the arguments are kept as primitives (not an options object).
const findGlobalOncePerRequest = cache(
  async (slug: GlobalSlug, locale: TypedLocale, depth: number | undefined) => {
    const payload = await getPayload({ config: configPromise })
    return payload.findGlobal({ slug, locale, ...(depth === undefined ? {} : { depth }) })
  },
)

/**
 * Fetches a Payload global at most once per request.
 *
 * Header, Footer, TopBar, the layout and several blocks all read the same
 * globals (contact, site-labels, business-hours, ...). Calling
 * `payload.findGlobal` directly in each of them ran the same MongoDB query
 * several times per page render (reported by Sentry as an N+1 query).
 *
 * Nothing is cached across requests, so CMS edits still show up on the next
 * page load.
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
