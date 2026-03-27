import path from "path"
import { fileURLToPath } from "url"

import { mongooseAdapter } from "@payloadcms/db-mongodb"
import { seoPlugin } from "@payloadcms/plugin-seo"
import { BlocksFeature, lexicalEditor } from "@payloadcms/richtext-lexical"
import { s3Storage } from "@payloadcms/storage-s3"
import { buildConfig } from "payload"
import sharp from "sharp"

import { MediaBlock } from "@/blocks/MediaBlock/config"
import { Blog } from "@/collections/Blog"
import { Doctors } from "@/collections/Doctors"
import { Media } from "@/collections/Media"
import { Services } from "@/collections/Services"
import { Users } from "@/collections/Users"
import { BusinessHours } from "@/payload/globals/BusinessHours/config"
import { Contact } from "@/payload/globals/Contact/config"
import { Footer } from "@/payload/globals/Footer/config"
import { Header } from "@/payload/globals/Header/config"
import { PriceList } from "@/payload/globals/PriceList/config"
import { SiteLabels } from "@/payload/globals/SiteLabels/config"
import { TopBar } from "@/payload/globals/TopBar/config"

import { Pages } from "./collections/Pages"
import { Reviews } from "@/collections/Reviews"

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  globals: [TopBar, Header, Footer, Contact, BusinessHours, SiteLabels, PriceList],
  collections: [Users, Media, Pages, Services, Doctors, Blog, Reviews],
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
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || "",
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ["pages"],
      uploadsCollection: "media",
      generateTitle: ({ doc }) => `${doc.title || ""}`,
      generateDescription: ({ doc }) => doc.title || "",
      tabbedUI: true,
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
