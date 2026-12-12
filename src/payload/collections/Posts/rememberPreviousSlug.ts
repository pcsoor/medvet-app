import type { CollectionBeforeChangeHook } from "payload"

/**
 * Keeps a list of a post's earlier slugs so their URLs can redirect to the
 * current one (see /aktualitasok/[slug]). Without this, renaming a slug would
 * break links that were already shared or indexed by Google.
 *
 * Must run after `normalizeSlug`, so it compares the final slug values.
 */
export const rememberPreviousSlug: CollectionBeforeChangeHook = ({
  data,
  originalDoc,
  operation,
}) => {
  if (operation !== "update" || !data) return data

  const oldSlug: unknown = originalDoc?.slug
  const newSlug: unknown = data.slug ?? oldSlug

  const known: unknown = Array.isArray(data.previousSlugs)
    ? data.previousSlugs
    : originalDoc?.previousSlugs
  const previous = Array.isArray(known)
    ? known.filter((s): s is string => typeof s === "string" && s.length > 0)
    : []

  if (typeof oldSlug === "string" && oldSlug && oldSlug !== newSlug) {
    previous.push(oldSlug)
  }

  // The current slug must never redirect away from itself (e.g. A → B → A).
  data.previousSlugs = [...new Set(previous)].filter((s) => s !== newSlug)

  return data
}
