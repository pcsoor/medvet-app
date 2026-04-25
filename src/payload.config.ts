import path from "path"
import { fileURLToPath } from "url"

import { mongooseAdapter } from "@payloadcms/db-mongodb"
import { seoPlugin } from "@payloadcms/plugin-seo"
import { BlocksFeature, lexicalEditor } from "@payloadcms/richtext-lexical"
import { s3Storage } from "@payloadcms/storage-s3"
import { buildConfig, LocalizationConfig } from "payload"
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

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Index.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  globals: [TopBar, Header, Footer, Contact, BusinessHours, SiteLabels, PriceList],
  collections: [Index, Media, Pages, Services, Doctors, Posts, Reviews],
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

      generateTitle: ({ doc }) => {
        const title = doc.title || ""
        if (title === "Kezdőlap" || title === "Home") {
          return "Med.Vet. Állatorvosi Rendelő | Szívvel az állatokért"
        }
        return `${title} | Med.Vet. Állatorvosi Rendelő`
      },

      generateDescription: () => {
        return "Tapasztalt állatorvosaink modern eszközökkel és nagy szeretettel várják kedvencét a Med.Vet. Állatorvosi Rendelőben a 13. kerületben."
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
