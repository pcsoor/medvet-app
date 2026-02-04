import { mergeOpenGraph } from "@/utilities/mergeOpenGraph"

import type { Page } from "@/payload-types"
import type { Metadata } from "next"

export const generateMeta = async (args: { doc: Partial<Page> | null }): Promise<Metadata> => {
  const { doc } = args

  const title = doc?.title ? doc?.title + " | Med.Vet. Állatklinika" : "Med.Vet. Állatklinika"

  return {
    openGraph: mergeOpenGraph({
      description: "",
      title,
      url: Array.isArray(doc?.slug) ? doc?.slug.join("/") : "/",
    }),
    title,
  }
}
