/**
 * Local SEO helpers: page titles and descriptions that tell Google the clinic
 * is a vet in Budapest's 13th district, plus parsing of the stored address.
 *
 * The clinic name always comes from the Contact global (companyName), so
 * renaming the clinic in the admin updates every title and the structured data.
 */

export type SeoLocale = "hu" | "en"

/** Google shows roughly the first 60 characters of a title. */
export const TITLE_MAX_LENGTH = 60

export const LOCAL_AREA: Record<SeoLocale, string> = {
  hu: "Budapest XIII. kerület",
  en: "Budapest District XIII",
}

const VET: Record<SeoLocale, string> = {
  hu: "Állatorvos",
  en: "Veterinarian",
}

export function toSeoLocale(locale: unknown): SeoLocale {
  return locale === "en" ? "en" : "hu"
}

/** "Med.Vet. Állatorvosi Rendelő" → "Med.Vet." (used when the full name doesn't fit). */
export function shortBrand(companyName: string): string {
  return companyName.trim().split(/\s+/)[0] || companyName
}

/**
 * Shorter versions of the clinic name to try, longest first:
 * "Med.Vet. Állatorvosi Rendelő" → ["Med.Vet. Állatorvosi Rendelő", "Med.Vet. Rendelő", "Med.Vet."]
 */
export function nameVariants(companyName: string): string[] {
  const words = companyName.trim().split(/\s+/)
  const variants = [companyName.trim()]
  if (words.length > 2) variants.push(`${words[0]} ${words[words.length - 1]}`)
  variants.push(shortBrand(companyName))
  return [...new Set(variants)]
}

/** Returns the first candidate that fits, or the shortest one if none does. */
export function fitTitle(candidates: string[]): string {
  const fitting = candidates.find((c) => c.length <= TITLE_MAX_LENGTH)
  if (fitting) return fitting
  return candidates.reduce((a, b) => (b.length < a.length ? b : a))
}

export type TitleKind = "home" | "service" | "page"

/**
 * Default title for a page without its own SEO title.
 * - home:    "Állatorvos Budapest XIII. kerület | Med.Vet. …"
 * - service: "Védőoltások – Budapest XIII. kerület | Med.Vet. …"
 * - page:    "Kapcsolat | Med.Vet. …"
 */
export function buildDefaultTitle(args: {
  kind: TitleKind
  title?: string | null
  companyName: string
  locale: SeoLocale
}): string {
  const { kind, companyName, locale } = args
  const title = args.title?.trim()
  const names = nameVariants(companyName)
  const area = LOCAL_AREA[locale]

  if (kind === "home" || !title) {
    return fitTitle(names.map((name) => `${VET[locale]} ${area} | ${name}`))
  }

  if (kind === "service") {
    return fitTitle([
      ...names.map((name) => `${title} – ${area} | ${name}`),
      ...names.map((name) => `${title} | ${name}`),
    ])
  }

  return fitTitle(names.map((name) => `${title} | ${name}`))
}

/** Default meta description for pages without their own. */
export function buildDefaultDescription(companyName: string, locale: SeoLocale): string {
  return locale === "en"
    ? `${companyName} – veterinary clinic in ${LOCAL_AREA.en} (Újlipótváros). Our experienced vets care for your pet with modern equipment and lots of love.`
    : `${companyName} – állatorvosi rendelő Budapest XIII. kerületében, Újlipótvárosban. Tapasztalt állatorvosaink modern eszközökkel és nagy szeretettel várják kedvencét.`
}

export type ParsedAddress = {
  postalCode?: string
  addressLocality?: string
  streetAddress: string
}

/**
 * Splits a Hungarian address into its parts for structured data:
 * "1136 Budapest, Tátra utca 25." → { postalCode: "1136", addressLocality: "Budapest", streetAddress: "Tátra utca 25." }
 * Also accepts "Budapest, Tátra u. 25., 1136". Anything else is kept as the street address.
 */
export function parseHungarianAddress(address: string | null | undefined): ParsedAddress {
  const value = (address ?? "").trim()

  const postalFirst = value.match(/^(\d{4})\s+([^,]+),\s*(.+)$/)
  if (postalFirst) {
    return {
      postalCode: postalFirst[1],
      addressLocality: postalFirst[2].trim(),
      streetAddress: postalFirst[3].trim(),
    }
  }

  const postalLast = value.match(/^([^,]+),\s*(.+?),?\s+(\d{4})$/)
  if (postalLast) {
    return {
      postalCode: postalLast[3],
      addressLocality: postalLast[1].trim(),
      streetAddress: postalLast[2].trim().replace(/,$/, ""),
    }
  }

  return { streetAddress: value }
}

/**
 * Reads coordinates from a Google Maps link when they're in it,
 * e.g. ".../@47.5170,19.0530,17z" or "...?q=47.5170,19.0530".
 */
export function coordinatesFromMapsUrl(
  url: string | null | undefined,
): { latitude: number; longitude: number } | undefined {
  if (!url) return undefined
  const match =
    url.match(/@(-?\d{1,3}\.\d+),(-?\d{1,3}\.\d+)/) ??
    url.match(/[?&](?:q|query|ll)=(-?\d{1,3}\.\d+),\s*(-?\d{1,3}\.\d+)/)
  if (!match) return undefined
  const latitude = Number(match[1])
  const longitude = Number(match[2])
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return undefined
  return { latitude, longitude }
}
