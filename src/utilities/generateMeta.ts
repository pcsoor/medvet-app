import { TypedLocale } from "payload"

import type { Metadata } from "next"

import { getCachedGlobal } from "@/lib/getCachedGlobal"
import {
  buildDefaultDescription,
  buildDefaultTitle,
  toSeoLocale,
  type TitleKind,
} from "@/utilities/localSeo"
import { mergeOpenGraph } from "@/utilities/mergeOpenGraph"

type Doc = {
  title?: string | null
  name?: string | null
  fullName?: string | null
  slug?: string | string[] | null
  meta?: {
    title?: string | null
    description?: string | null
  }
}

export const generateMeta = async (args: {
  doc: Doc | null
  locale: string
  /** "service" adds the district to the default title. */
  kind?: Exclude<TitleKind, "home">
}): Promise<Metadata> => {
  const { doc, locale, kind = "page" } = args
  const seoLocale = toSeoLocale(locale)

  const contact = await getCachedGlobal({
    slug: "contact",
    locale: locale as TypedLocale,
  })
  const companyName = contact.companyName || "Med.Vet. Állatorvosi Rendelő"

  const slug = Array.isArray(doc?.slug) ? doc?.slug.join("/") : doc?.slug || "/"
  const isHomePage = slug === "home" || slug === "index" || slug === "/"
  const url = slug === "home" ? "/" : `/${slug}`

  // An SEO title set in the admin is used exactly as written (the admin's
  // 50–60 character counter refers to the whole title). Previously the clinic
  // name was appended to it again on every page except the homepage.
  const title =
    doc?.meta?.title?.trim() ||
    buildDefaultTitle({
      kind: isHomePage ? "home" : kind,
      title: doc?.title || doc?.name || doc?.fullName,
      companyName,
      locale: seoLocale,
    })

  const description =
    doc?.meta?.description?.trim() || buildDefaultDescription(companyName, seoLocale)

  return {
    description,
    openGraph: mergeOpenGraph({
      description,
      siteName: companyName,
      title,
      url,
    }),
    title,
  }
}
