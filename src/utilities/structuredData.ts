import type { BusinessHour, Contact, Doctor, Media, Post, Review, Service } from "@/payload-types"

import { coordinatesFromMapsUrl, parseHungarianAddress } from "@/utilities/localSeo"
import { isMediaObject } from "@/utilities/media"

type Locale = "hu" | "en"

const DAY_TO_SCHEMA: Record<string, string> = {
  Monday: "https://schema.org/Monday",
  Tuesday: "https://schema.org/Tuesday",
  Wednesday: "https://schema.org/Wednesday",
  Thursday: "https://schema.org/Thursday",
  Friday: "https://schema.org/Friday",
  Saturday: "https://schema.org/Saturday",
  Sunday: "https://schema.org/Sunday",
}

export const ORG_ID = "#organization"

export function localizedPath(locale: Locale, defaultLocale: Locale, path: string) {
  const clean = path.startsWith("/") ? path : `/${path}`
  if (locale === defaultLocale) return clean
  return `/${locale}${clean === "/" ? "" : clean}`
}

export function absoluteUrl(siteUrl: string, path: string) {
  return `${siteUrl.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`
}

export function mediaUrl(
  siteUrl: string,
  media: string | Media | null | undefined,
): string | undefined {
  if (!isMediaObject(media)) return undefined
  const url = media.url
  if (!url) return undefined
  if (/^https?:\/\//i.test(url)) return url
  return absoluteUrl(siteUrl, url)
}

type LexicalNode = {
  type?: string
  text?: string
  children?: LexicalNode[]
  [k: string]: unknown
}

export function lexicalToPlainText(richText: unknown, maxLen = 5000): string {
  if (!richText || typeof richText !== "object") return ""
  const root = (richText as { root?: LexicalNode }).root
  if (!root) return ""

  const out: string[] = []
  const walk = (node: LexicalNode) => {
    if (typeof node.text === "string") {
      out.push(node.text)
      return
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) walk(child)
      if (node.type === "paragraph" || node.type === "heading" || node.type === "listitem") {
        out.push("\n")
      }
    }
  }
  walk(root)

  return out
    .join("")
    .replace(/\n{2,}/g, "\n")
    .trim()
    .slice(0, maxLen)
}

function normalizeTime(t?: string | null): string | undefined {
  if (!t) return undefined
  const m = /^(\d{1,2}):?(\d{2})$/.exec(t.trim())
  if (!m) return undefined
  return `${m[1].padStart(2, "0")}:${m[2]}`
}

function buildOpeningHours(businessHours: BusinessHour | null | undefined) {
  if (!businessHours?.days) return []
  const specs: Record<string, unknown>[] = []
  for (const day of businessHours.days) {
    if (!day?.day || day.closed) continue
    const dayUrl = DAY_TO_SCHEMA[day.day]
    if (!dayUrl) continue
    for (const slot of day.slots ?? []) {
      const opens = normalizeTime(slot?.openingTime)
      const closes = normalizeTime(slot?.closingTime)
      if (!opens || !closes) continue
      specs.push({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: dayUrl,
        opens,
        closes,
      })
    }
  }
  return specs
}

function buildAggregateRating(reviews: Review[] | undefined) {
  if (!reviews || reviews.length === 0) return undefined
  const visible = reviews.filter((r) => r.isVisible !== false && typeof r.rating === "number")
  if (visible.length === 0) return undefined
  const total = visible.reduce((sum, r) => sum + (r.rating || 0), 0)
  const value = total / visible.length
  return {
    "@type": "AggregateRating",
    ratingValue: Math.round(value * 10) / 10,
    reviewCount: visible.length,
    bestRating: 5,
    worstRating: 1,
  }
}

function buildReviews(reviews: Review[] | undefined, siteUrl: string) {
  if (!reviews) return undefined
  const visible = reviews.filter((r) => r.isVisible !== false && r.text)
  if (visible.length === 0) return undefined
  return visible.slice(0, 10).map((r) => ({
    "@type": "Review",
    author: { "@type": "Person", name: r.authorName },
    reviewRating: {
      "@type": "Rating",
      ratingValue: r.rating,
      bestRating: 5,
      worstRating: 1,
    },
    reviewBody: r.text,
    image: mediaUrl(siteUrl, r.profilePhoto),
  }))
}

function buildGeo(contact: Contact) {
  const coords =
    typeof contact.latitude === "number" && typeof contact.longitude === "number"
      ? { latitude: contact.latitude, longitude: contact.longitude }
      : coordinatesFromMapsUrl(contact.googleMapsUrl)
  return coords ? { "@type": "GeoCoordinates", ...coords } : undefined
}

function buildSameAs(contact: Contact, extra: (string | null | undefined)[] = []) {
  const links = [...(contact.profileLinks ?? []).map((p) => p.url), ...extra]
    .map((url) => url?.trim())
    .filter((url): url is string => !!url && /^https?:\/\//.test(url))
  const unique = [...new Set(links)]
  return unique.length ? unique : undefined
}

export function buildVeterinaryCareLd(args: {
  contact: Contact
  businessHours: BusinessHour | null
  reviews?: Review[]
  locale: Locale
  defaultLocale: Locale
  siteUrl: string
  logoUrl?: string
  /** More profile links to list in sameAs, e.g. the Top Bar's social media link. */
  extraSameAs?: (string | null | undefined)[]
}) {
  const { contact, businessHours, reviews, locale, defaultLocale, siteUrl, logoUrl, extraSameAs } =
    args
  const homePath = localizedPath(locale, defaultLocale, "/")
  const url = absoluteUrl(siteUrl, homePath)

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "VeterinaryCare",
    "@id": absoluteUrl(siteUrl, `/${ORG_ID}`),
    name: contact.companyName,
    url,
    telephone: contact.phoneNumber,
    email: contact.email,
    address: {
      "@type": "PostalAddress",
      ...parseHungarianAddress(contact.address),
      addressCountry: "HU",
    },
    geo: buildGeo(contact),
    hasMap: contact.googleMapsUrl || undefined,
    sameAs: buildSameAs(contact, extraSameAs),
    foundingDate: contact.foundingYear ? String(contact.foundingYear) : undefined,
    image: logoUrl,
    logo: logoUrl,
    openingHoursSpecification: buildOpeningHours(businessHours),
    aggregateRating: buildAggregateRating(reviews),
    review: buildReviews(reviews, siteUrl),
    // The district matters for local searches such as "állatorvos 13. kerület";
    // "HU" told Google the clinic serves the whole country.
    areaServed: [
      { "@type": "AdministrativeArea", name: "Budapest XIII. kerülete" },
      { "@type": "City", name: "Budapest" },
    ],
    inLanguage: locale,
  }

  return stripUndefined(data)
}

export function buildPhysicianLd(args: {
  doctor: Doctor
  locale: Locale
  defaultLocale: Locale
  siteUrl: string
  orgName: string
}) {
  const { doctor, locale, defaultLocale, siteUrl, orgName } = args
  const path = localizedPath(
    locale,
    defaultLocale,
    locale === "en" ? `/doctors/${doctor.slug}` : `/orvosaink/${doctor.slug}`,
  )
  const url = absoluteUrl(siteUrl, path)
  const description = lexicalToPlainText(doctor.introductionSection?.introductionText, 600)
  const knowsAbout = doctor.qualificationsSection?.qualifications
    ?.map((q) => q.qualification)
    .filter(Boolean)

  return stripUndefined({
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": `${url}#physician`,
    name: doctor.fullName,
    jobTitle: doctor.position,
    image: mediaUrl(siteUrl, doctor.photo),
    url,
    description: description || undefined,
    knowsAbout: knowsAbout && knowsAbout.length > 0 ? knowsAbout : undefined,
    worksFor: {
      "@type": "VeterinaryCare",
      "@id": absoluteUrl(siteUrl, `/${ORG_ID}`),
      name: orgName,
    },
    medicalSpecialty: "https://schema.org/VeterinaryCare",
    inLanguage: locale,
  })
}

export function buildMedicalProcedureLd(args: {
  service: Service
  locale: Locale
  defaultLocale: Locale
  siteUrl: string
  orgName: string
}) {
  const { service, locale, defaultLocale, siteUrl, orgName } = args
  const path = localizedPath(
    locale,
    defaultLocale,
    locale === "en" ? `/services/${service.slug}` : `/szolgaltatasok/${service.slug}`,
  )
  const url = absoluteUrl(siteUrl, path)
  const longDescription = lexicalToPlainText(service.descriptionSection?.longDescription, 1500)
  const description = service.shortDescription || longDescription || undefined

  return stripUndefined({
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    "@id": `${url}#procedure`,
    name: service.title,
    description,
    url,
    image: mediaUrl(siteUrl, service.icon),
    provider: {
      "@type": "VeterinaryCare",
      "@id": absoluteUrl(siteUrl, `/${ORG_ID}`),
      name: orgName,
    },
    inLanguage: locale,
  })
}

export function buildFaqPageLd(args: {
  questions: NonNullable<NonNullable<Service["faqSection"]>["questions"]>
}) {
  const { questions } = args
  const items = questions
    .map((q) => {
      const answer = lexicalToPlainText(q.answer, 1500)
      if (!q.question || !answer) return null
      return {
        "@type": "Question",
        name: q.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: answer,
        },
      }
    })
    .filter(Boolean)

  if (items.length === 0) return null

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items,
  }
}

export function buildBlogPostingLd(args: {
  post: Post
  locale: Locale
  defaultLocale: Locale
  siteUrl: string
  orgName: string
  logoUrl?: string
}) {
  const { post, locale, defaultLocale, siteUrl, orgName, logoUrl } = args
  const path = localizedPath(
    locale,
    defaultLocale,
    locale === "en" ? `/news/${post.slug}` : `/aktualitasok/${post.slug}`,
  )
  const url = absoluteUrl(siteUrl, path)

  return stripUndefined({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    headline: post.title,
    description: post.excerpt || undefined,
    image: mediaUrl(siteUrl, post.thumbnail) || mediaUrl(siteUrl, post.hero?.image),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    inLanguage: locale,
    publisher: {
      "@type": "Organization",
      "@id": absoluteUrl(siteUrl, `/${ORG_ID}`),
      name: orgName,
      logo: logoUrl
        ? {
            "@type": "ImageObject",
            url: logoUrl,
          }
        : undefined,
    },
  })
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue
    if (Array.isArray(v) && v.length === 0) continue
    out[k] = v
  }
  return out as T
}
