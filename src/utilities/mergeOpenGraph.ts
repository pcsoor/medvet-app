import { getServerSideURL } from "./getURL"

import type { Metadata } from "next"

const defaultOpenGraph: Metadata["openGraph"] = {
  type: "website",
  description: "Med.Vet. Állatorvosi Rendelő – állatorvosi rendelő Budapesten.",
  images: [
    {
      url: `${getServerSideURL()}/api/og`,
    },
  ],
  siteName: "Med.Vet. Állatorvosi Rendelő",
  title: "Med.Vet. Állatorvosi Rendelő",
}

export const mergeOpenGraph = (og?: Metadata["openGraph"]): Metadata["openGraph"] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
