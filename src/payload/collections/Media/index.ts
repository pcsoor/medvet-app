import path from "path"

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical"

import type { CollectionConfig } from "payload"

export const Media: CollectionConfig = {
  slug: "media",
  labels: {
    singular: "Média",
    plural: "Média",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "alt",
      label: "Alt szöveg",
      admin: {
        description: "Képernyőolvasók és SEO számára",
      },
      type: "text",
      required: true,
    },
    {
      name: "caption",
      label: "Képaláírás",
      type: "richText",
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  upload: {
    staticDir: path.resolve(process.cwd(), "media"),
    handlers: [
      // Crawlers request URLs such as /api/media/file/photo.png\\\ (copied from
      // escaped JSON). Payload rejects those filenames, but the S3 adapter turns
      // that rejection into a 500. Answer 404 before the request reaches it.
      // Runs before the S3 handler, which the storage plugin appends after this one.
      (_req, { params: { filename } }) => {
        if (/[\\/]/.test(filename)) {
          return new Response(null, { status: 404, statusText: "Not Found" })
        }
      },
    ],
  },
}
