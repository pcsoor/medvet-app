import { TypedLocale } from "payload"

import type { Metadata } from "next"

import { getCachedGlobal } from "@/lib/getCachedGlobal"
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
}): Promise<Metadata> => {
  const { doc, locale } = args

  const contact = await getCachedGlobal({
    slug: "contact",
    locale: locale as TypedLocale,
  })
  const companyName = contact.companyName || "Med.Vet. Állatorvosi Rendelő"

  const slug = Array.isArray(doc?.slug) ? doc?.slug.join("/") : doc?.slug || "/"
  const isHomePage = slug === "home" || slug === "index" || slug === "/"
  const url = slug === "home" ? "/" : `/${slug}`

  const docTitle = doc?.meta?.title || doc?.title || doc?.name || doc?.fullName

  let title = companyName

  if (isHomePage) {
    title = doc?.meta?.title ? doc.meta.title : `${companyName} | Szívvel az állatokért`
  } else if (docTitle) {
    title = `${docTitle} | ${companyName}`
  }

  const description = doc?.meta?.description || title

  return {
    description: description,
    openGraph: mergeOpenGraph({
      description: description,
      title,
      url,
    }),
    title,
  }
}
