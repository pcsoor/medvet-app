import type { CollectionBeforeChangeHook, TextField } from "payload"

/**
 * Earlier slugs of a document. Their URLs permanently redirect to the
 * current one, so renaming a slug doesn't break shared links or search results.
 *
 * Filled automatically when the slug changes (rememberPreviousSlug), and
 * editable, so old addresses from before this existed can be added by hand.
 */
export function previousSlugsField({ localized = false }: { localized?: boolean } = {}): TextField {
  return {
    name: "previousSlugs",
    type: "text",
    hasMany: true,
    index: true,
    localized,
    label: "Korábbi URL-ek",
    admin: {
      position: "sidebar",
      description:
        "Régi webcímek, amelyek automatikusan erre az oldalra irányítanak. Ha módosítod a fenti URL-t (Feloldás → átírás → mentés), a régi magától ide kerül. Korábbi címet kézzel is felvehetsz: elég a végét beírni vagy a teljes linket bemásolni.",
    },
  }
}

/**
 * Turns a hand-entered value into a bare slug:
 * "https://medvet.hu/szolgaltatasok/szrvizsglatok/" → "szrvizsglatok".
 * The slug itself is kept as is (old slugs can contain odd characters,
 * e.g. a trailing hyphen), only whitespace, case and URL encoding are cleaned.
 */
export function normalizePreviousSlug(value: string): string {
  const withoutQuery = value.trim().split(/[?#]/)[0]
  const segments = withoutQuery.split("/").filter(Boolean)
  const last = segments[segments.length - 1] ?? ""
  let decoded = last
  try {
    decoded = decodeURIComponent(last)
  } catch {
    // keep the raw segment if it isn't valid URL encoding
  }
  return decoded.trim().toLowerCase()
}

/**
 * Records the old slug when it changes. Must run after `normalizeSlug`,
 * so it compares the final slug values. With localized slugs, Payload passes
 * the values of the locale being saved, so each language keeps its own list.
 */
export const rememberPreviousSlug: CollectionBeforeChangeHook = ({
  data,
  originalDoc,
  operation,
}) => {
  if (!data) return data

  const oldSlug: unknown = operation === "update" ? originalDoc?.slug : undefined
  const newSlug: unknown = data.slug ?? oldSlug

  const known: unknown = Array.isArray(data.previousSlugs)
    ? data.previousSlugs
    : originalDoc?.previousSlugs
  const previous = Array.isArray(known)
    ? known
        .filter((s): s is string => typeof s === "string")
        .map(normalizePreviousSlug)
        .filter((s) => s.length > 0)
    : []

  if (typeof oldSlug === "string" && oldSlug && oldSlug !== newSlug) {
    previous.push(oldSlug)
  }

  // The current slug must never redirect away from itself (e.g. A → B → A).
  const cleaned = [...new Set(previous)].filter((s) => s !== newSlug)
  if (operation === "update" || cleaned.length > 0 || Array.isArray(data.previousSlugs)) {
    data.previousSlugs = cleaned
  }

  return data
}
