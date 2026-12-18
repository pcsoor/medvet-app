import configPromise from "@payload-config"
import { getPayload, TypedLocale } from "payload"

import type { MetadataRoute } from "next"

import { getServerSideURL } from "@/utilities/getURL"

// Without this, Next.js builds the sitemap once per deploy, so renamed or new
// pages only appeared after the next deploy. Regenerate it at most hourly.
export const revalidate = 3600

const LOCALES: { code: TypedLocale; prefix: string }[] = [
  { code: "hu", prefix: "" },
  { code: "en", prefix: "/en" },
]

const COLLECTION_PATHS: Record<string, Record<string, string>> = {
  posts: { hu: "aktualitasok", en: "news" },
  doctors: { hu: "orvosaink", en: "doctors" },
  services: { hu: "szolgaltatasok", en: "services" },
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config: configPromise })
  const base = getServerSideURL()
  const entries: MetadataRoute.Sitemap = []

  // Homepages
  entries.push(
    { url: `${base}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${base}/en`, changeFrequency: "weekly", priority: 0.9 },
  )

  for (const { code, prefix } of LOCALES) {
    // Generic pages (excluding homepage slug)
    const pages = await payload.find({
      collection: "pages",
      locale: code,
      pagination: false,
      depth: 0,
      where: { slug: { not_equals: "home" } },
    })
    for (const page of pages.docs) {
      entries.push({
        url: `${base}${prefix}/${page.slug}`,
        lastModified: page.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      })
    }

    // Posts
    const posts = await payload.find({
      collection: "posts",
      locale: code,
      pagination: false,
      depth: 0,
      where: { or: [{ isVisible: { equals: true } }, { isVisible: { exists: false } }] },
    })
    const postsPath = COLLECTION_PATHS.posts[code]
    for (const post of posts.docs) {
      entries.push({
        url: `${base}${prefix}/${postsPath}/${post.slug}`,
        lastModified: post.updatedAt,
        changeFrequency: "monthly",
        priority: 0.6,
      })
    }

    // Doctors
    const doctors = await payload.find({
      collection: "doctors",
      locale: code,
      pagination: false,
      depth: 0,
    })
    const doctorsPath = COLLECTION_PATHS.doctors[code]
    for (const doctor of doctors.docs) {
      entries.push({
        url: `${base}${prefix}/${doctorsPath}/${doctor.slug}`,
        lastModified: doctor.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
      })
    }

    // Services (slug is localized per locale)
    const services = await payload.find({
      collection: "services",
      locale: code,
      pagination: false,
      depth: 0,
      where: { or: [{ isVisible: { equals: true } }, { isVisible: { exists: false } }] },
    })
    const servicesPath = COLLECTION_PATHS.services[code]
    for (const service of services.docs) {
      entries.push({
        url: `${base}${prefix}/${servicesPath}/${service.slug}`,
        lastModified: service.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
      })
    }
  }

  return entries
}
