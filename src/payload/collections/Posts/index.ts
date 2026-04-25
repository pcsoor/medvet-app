import { lexicalEditor } from "@payloadcms/richtext-lexical"
import { CollectionConfig, slugField } from "payload"
import slugify from "slugify"

import { Hero } from "@/payload/blocks/HeroBlock"

export const Posts: CollectionConfig = {
  slug: "posts",
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data?.slug) {
          data.slug = slugify(data.slug, { locale: "hu", lower: true, strict: true })
        }
        return data
      },
    ],
  },
  labels: {
    singular: "Bejegyzés",
    plural: "Bejegyzések",
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "publishedAt", "isVisible", "updatedAt"],
    group: "Tartalom",
  },
  defaultSort: "-publishedAt",
  access: {
    read: () => true,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Általános",
          description: "A bejegyzés alapvető információi",
          fields: [
            {
              name: "title",
              type: "text",
              label: "Cím",
              required: true,
            },
            slugField(),
            {
              type: "row",
              fields: [
                {
                  name: "sortOrder",
                  type: "number",
                  label: "Sorrend",
                  defaultValue: 0,
                  admin: {
                    width: "25%",
                    description: "Kisebb szám = előrébb jelenik meg",
                  },
                },
                {
                  name: "isVisible",
                  type: "checkbox",
                  label: "Látható a weboldalon",
                  defaultValue: true,
                  admin: {
                    width: "25%",
                    description: "Ha nincs bejelölve, a bejegyzés nem jelenik meg a weboldalon",
                  },
                },
                {
                  name: "publishedAt",
                  type: "date",
                  label: "Megjelenés dátuma",
                  required: true,
                  defaultValue: () => new Date().toISOString(),
                  admin: {
                    width: "50%",
                    date: {
                      pickerAppearance: "dayOnly",
                      displayFormat: "yyyy.MM.dd",
                    },
                  },
                },
              ],
            },
            {
              name: "thumbnail",
              type: "upload",
              relationTo: "media",
              label: "Borítókép",
              required: true,
              admin: {
                description: "A bejegyzés borítóképe (kártyákon jelenik meg)",
              },
            },
            {
              name: "excerpt",
              type: "textarea",
              label: "Rövid leírás",
              admin: {
                description: "Rövid bemutató szöveg, ami a blog kártyákon jelenik meg",
              },
            },
          ],
        },
        {
          label: "Hero",
          description: "A bejegyzés oldal fejléce és bemutató képe",
          fields: [Hero],
        },
        {
          label: "Tartalom",
          description: "A bejegyzés tartalma",
          fields: [
            {
              name: "content",
              type: "richText",
              label: "Tartalom",
              required: true,
              editor: lexicalEditor(),
            },
          ],
        },
      ],
    },
  ],
}
