import path from "path"
import { fileURLToPath } from "url"

import { mongooseAdapter } from "@payloadcms/db-mongodb"
import { seoPlugin } from "@payloadcms/plugin-seo"
import { BlocksFeature, lexicalEditor } from "@payloadcms/richtext-lexical"
import { s3Storage } from "@payloadcms/storage-s3"
import { buildConfig, LocalizationConfig, type Payload, type TypedLocale } from "payload"
import sharp from "sharp"

import { Pages } from "./payload/collections/Pages"

import localization from "@/i18n/localization"
import { MediaBlock } from "@/payload/blocks/MediaBlock"
import { Doctors } from "@/payload/collections/Doctors"
import { Media } from "@/payload/collections/Media"
import { Posts } from "@/payload/collections/Posts"
import { Reviews } from "@/payload/collections/Reviews"
import { Services } from "@/payload/collections/Services"
import { Index } from "@/payload/collections/Users"
import { BusinessHours } from "@/payload/globals/BusinessHours"
import { Contact } from "@/payload/globals/Contact"
import { Footer } from "@/payload/globals/Footer"
import { Header } from "@/payload/globals/Header"
import { PriceList } from "@/payload/globals/PriceList"
import { SiteLabels } from "@/payload/globals/SiteLabels"
import { TopBar } from "@/payload/globals/TopBar"
import {
  withCollectionCacheRevalidation,
  withGlobalCacheRevalidation,
} from "@/payload/hooks/revalidateContentCache"
import { buildDefaultDescription, buildDefaultTitle, toSeoLocale } from "@/utilities/localSeo"

async function getCompanyName(payload: Payload, locale: string | undefined): Promise<string> {
  const contact = await payload.findGlobal({
    slug: "contact",
    locale: (locale ?? localization.defaultLocale) as TypedLocale,
    depth: 0,
  })
  return contact.companyName || "Med.Vet. Állatorvosi Rendelő"
}

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Index.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    // Show the clinic's icon in the admin's browser tab instead of Payload's.
    meta: {
      icons: [
        { rel: "icon", type: "image/png", url: "/icon.png" },
        { rel: "apple-touch-icon", type: "image/png", url: "/apple-icon.png" },
      ],
    },
  },
  // Saving content clears the site's content cache (see revalidateContentCache).
  // Users are left out, so admin logins don't clear it.
  globals: [TopBar, Header, Footer, Contact, BusinessHours, SiteLabels, PriceList].map(
    withGlobalCacheRevalidation,
  ),
  collections: [
    Index,
    ...[Media, Pages, Services, Doctors, Posts, Reviews].map(withCollectionCacheRevalidation),
  ],
  editor: lexicalEditor({
    features: ({ rootFeatures }) => {
      return [
        ...rootFeatures,
        BlocksFeature({
          blocks: [MediaBlock],
        }),
      ]
    },
  }),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  i18n: {
    fallbackLanguage: "hu",
  },
  localization: localization as LocalizationConfig,
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || "",
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ["pages", "services"],
      uploadsCollection: "media",
      tabbedUI: true,

      // Same defaults as the website (see generateMeta), so the admin's
      // "Generate" buttons suggest titles that fit and mention the district.
      generateTitle: async ({ doc, collectionSlug, locale, req }) => {
        const companyName = await getCompanyName(req.payload, locale)
        const isHome = doc?.slug === "home" || doc?.title === "Kezdőlap" || doc?.title === "Home"
        return buildDefaultTitle({
          kind: isHome ? "home" : collectionSlug === "services" ? "service" : "page",
          title: doc?.title,
          companyName,
          locale: toSeoLocale(locale),
        })
      },

      generateDescription: async ({ locale, req }) => {
        const companyName = await getCompanyName(req.payload, locale)
        return buildDefaultDescription(companyName, toSeoLocale(locale))
      },
    }),
    s3Storage({
      collections: {
        media: true,
      },
      bucket: process.env.S3_BUCKET as string,
      config: {
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
        },
        region: process.env.S3_REGION,
      },
    }),
  ],
})
