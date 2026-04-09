import configPromise from "@payload-config"
import { unstable_cache } from "next/cache"
import { getPayload, TypedLocale } from "payload"

import type { SiteLabel } from "@/payload-types"

export const getBusinessHours = unstable_cache(
  async (locale: string) => {
    const payload = await getPayload({ config: configPromise })
    return payload.findGlobal({ slug: "business-hours", locale: locale as TypedLocale })
  },
  ["business-hours"],
  { revalidate: 300 },
)

export const getSiteLabels = unstable_cache(
  async (locale: string) => {
    const payload = await getPayload({ config: configPromise })
    return payload.findGlobal({
      slug: "site-labels",
      locale: locale as TypedLocale,
    }) as Promise<SiteLabel>
  },
  ["site-labels"],
  { revalidate: 300 },
)

export const getDoctorProfiles = unstable_cache(
  async (locale: string) => {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: "doctors",
      limit: 50,
      locale: locale as TypedLocale,
      sort: "sortOrder",
    })
    return docs
  },
  ["doctor-profiles"],
  { revalidate: 300 },
)
