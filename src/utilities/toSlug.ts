import slugify from "slugify"

import type { SlugField } from "payload"

// Payload doesn't export its Slugify type, so derive it from slugField's options.
type Slugify = NonNullable<NonNullable<Parameters<SlugField>[0]>["slugify"]>

/**
 * Turns text into a URL slug, transliterating Hungarian letters instead of
 * dropping them: "Őszi oltási akció!" → "oszi-oltasi-akcio".
 *
 * Payload's built-in slugify removes every non-ASCII character
 * ("Toklász" → "toklsz"), so use this everywhere a slug is created.
 */
export function toSlug(value: unknown): string {
  if (typeof value !== "string") return ""

  return slugify(value.replace(/&/g, " és "), {
    locale: "hu",
    lower: true,
    strict: true,
    trim: true,
  })
}

/**
 * For `slugField({ slugify })`: used when a slug is generated from the title
 * on save and by the "Generate" button in the admin.
 */
export const slugifyField: Slugify = ({ valueToSlugify }) => toSlug(valueToSlugify) || undefined

/**
 * Collection `beforeChange` hook that normalizes a slug typed in by hand.
 */
export function normalizeSlug<T extends { slug?: unknown }>({ data }: { data: T }): T {
  if (data?.slug && typeof data.slug === "string") {
    data.slug = toSlug(data.slug)
  }
  return data
}
