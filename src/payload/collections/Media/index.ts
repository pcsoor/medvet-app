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
  },
}
