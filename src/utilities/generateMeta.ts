import { getPayload } from "payload"

import { mergeOpenGraph } from "@/utilities/mergeOpenGraph"
import configPromise from "@payload-config"

import type { Page } from "@/payload-types"
import type { Metadata } from "next"

export const generateMeta = async (args: { doc: Partial<Page> | null }): Promise<Metadata> => {
  const { doc } = args

  const payload = await getPayload({ config: configPromise })
  const contact = await payload.findGlobal({ slug: "contact" })
  const companyName = contact.companyName || "Med.Vet. Állatklinika"

  const title = doc?.title ? doc?.title + " | " + companyName : companyName

  return {
    openGraph: mergeOpenGraph({
      description: "",
      title,
      url: Array.isArray(doc?.slug) ? doc?.slug.join("/") : "/",
    }),
    title,
  }
}
