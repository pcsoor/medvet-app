import configPromise from "@payload-config"
import { getPayload, TypedLocale } from "payload"

import type { Metadata } from "next"

import { mergeOpenGraph } from "@/utilities/mergeOpenGraph"

type Doc = {
  title?: string | null
  name?: string | null
  fullName?: string | null
  slug?: string | string[] | null
}

export const generateMeta = async (args: {
  doc: Doc | null
  locale: string
}): Promise<Metadata> => {
  const { doc, locale } = args

  const payload = await getPayload({ config: configPromise })
  const contact = await payload.findGlobal({
    slug: "contact",
    locale: locale as TypedLocale,
  })
  const companyName = contact.companyName || "Med.Vet. Állatklinika"

  const docTitle = doc?.title || doc?.name || doc?.fullName
  const title = docTitle ? docTitle + " | " + companyName : companyName

  return {
    openGraph: mergeOpenGraph({
      description: "",
      title,
      url: Array.isArray(doc?.slug) ? doc?.slug.join("/") : "/",
    }),
    title,
  }
}
