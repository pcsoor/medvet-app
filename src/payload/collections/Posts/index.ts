import { lexicalEditor } from "@payloadcms/richtext-lexical"
import { CollectionConfig, slugField } from "payload"

import { rememberPreviousSlug } from "./rememberPreviousSlug"

import { Hero } from "@/payload/blocks/HeroBlock"
import { normalizeSlug, slugifyField } from "@/utilities/toSlug"

export const Posts: CollectionConfig = {
  slug: "posts",
  hooks: {
    // Order matters: normalize first, then compare with the saved slug.
    beforeChange: [normalizeSlug, rememberPreviousSlug],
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
            slugField({
              slugify: slugifyField,
              overrides: (row) => {
                const slug = row.fields[1]
                if (slug && "name" in slug) slug.label = "URL (slug)"
                return row
              },
            }),
            {
              name: "previousSlugs",
              type: "text",
              hasMany: true,
              index: true,
              label: "Korábbi URL-ek",
              admin: {
                position: "sidebar",
                readOnly: true,
                description:
                  "Az URL módosításához kattints a fenti „Feloldás” gombra, írd át, majd mentsd. A „Generálás” gomb a címből készít újat. A régi címek itt jelennek meg, és automatikusan az új címre irányítanak.",
              },
            },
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
