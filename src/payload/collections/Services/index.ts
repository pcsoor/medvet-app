import { lexicalEditor } from "@payloadcms/richtext-lexical"
import { CollectionConfig, slugField } from "payload"

import { Hero } from "@/payload/blocks/HeroBlock"
import { previousSlugsField, rememberPreviousSlug } from "@/payload/fields/previousSlugs"
import { normalizeSlug, slugifyField } from "@/utilities/toSlug"

export const Services: CollectionConfig = {
  slug: "services",
  hooks: {
    // Order matters: normalize first, then compare with the saved slug.
    beforeChange: [normalizeSlug, rememberPreviousSlug],
  },
  labels: {
    singular: "Szolgáltatás",
    plural: "Szolgáltatások",
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "sortOrder", "isVisible", "updatedAt"],
  },
  defaultSort: "sortOrder",
  access: {
    read: () => true,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        // Tab 1: General Information
        {
          label: "Általános",
          description: "A szolgáltatás alapvető információi",
          fields: [
            {
              name: "title",
              type: "text",
              label: "Szolgáltatás neve",
              required: true,
              localized: true,
            },
            slugField({ localized: true, slugify: slugifyField }),
            previousSlugsField({ localized: true }),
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
                    width: "75%",
                    description: "Ha nincs bejelölve, a szolgáltatás nem jelenik meg a weboldalon",
                  },
                },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "icon",
                  type: "upload",
                  relationTo: "media",
                  label: "Ikon",
                  required: true,
                  admin: {
                    width: "50%",
                    description: "A szolgáltatás ikonja (kártyákon jelenik meg)",
                  },
                },
              ],
            },
            {
              name: "shortDescription",
              type: "textarea",
              label: "Rövid leírás",
              required: true,
              localized: true,
              admin: {
                description: "Rövid bemutató szöveg, ami a szolgáltatás kártyákon jelenik meg",
              },
            },
          ],
        },
        // Tab 2: Hero Section
        {
          label: "Hero",
          description: "A szolgáltatás oldal fejléce és bemutató képe",
          fields: [Hero],
        },
        // Tab 3: Page Content
        {
          label: "Oldal tartalma",
          description: "A szolgáltatás részletes leírása és tartalmi elemei",
          fields: [
            // Description Section
            {
              name: "descriptionSection",
              type: "group",
              label: "Áttekintés szekció",
              admin: {
                description: "A szolgáltatás részletes bemutatása",
              },
              fields: [
                {
                  name: "sectionLabel",
                  type: "text",
                  label: "Szekció címe",
                  defaultValue: "Áttekintés",
                  localized: true,
                  required: true,
                  admin: {
                    description: "A szekció fejléce (pl. 'Áttekintés', 'A szolgáltatásról')",
                  },
                },
                {
                  name: "longDescription",
                  type: "richText",
                  label: "Részletes leírás",
                  localized: true,
                },
              ],
            },
            // Process Section
            {
              name: "processSection",
              type: "group",
              label: "Folyamat szekció",
              admin: {
                description: "A szolgáltatás lépéseinek bemutatása",
              },
              fields: [
                {
                  name: "sectionLabel",
                  type: "text",
                  label: "Szekció címe",
                  defaultValue: "Mire számíthat?",
                  localized: true,
                  required: true,
                },
                {
                  name: "steps",
                  type: "array",
                  label: "Lépések",
                  admin: {
                    description: "A folyamat egyes lépéseinek leírása sorrendben",
                    initCollapsed: true,
                    components: {
                      RowLabel: "@/payload/admin/RowLabels#StepRowLabel",
                    },
                  },
                  fields: [
                    {
                      name: "stepDescription",
                      type: "textarea",
                      label: "Lépés leírása",
                      localized: true,
                      admin: {
                        rows: 3,
                      },
                    },
                  ],
                },
              ],
            },
            // FAQ Section
            {
              name: "faqSection",
              type: "group",
              label: "GYIK szekció",
              admin: {
                description: "Gyakran ismételt kérdések a szolgáltatásról",
              },
              fields: [
                {
                  name: "sectionLabel",
                  type: "text",
                  label: "Szekció címe",
                  defaultValue: "Gyakran ismételt kérdések",
                  required: true,
                  localized: true,
                },
                {
                  name: "questions",
                  type: "array",
                  label: "Kérdések",
                  admin: {
                    initCollapsed: true,
                    components: {
                      RowLabel: "@/payload/admin/RowLabels#QuestionRowLabel",
                    },
                  },
                  labels: {
                    singular: "Kérdés",
                    plural: "Kérdések",
                  },
                  fields: [
                    {
                      name: "question",
                      type: "text",
                      label: "Kérdés",
                      required: true,
                      localized: true,
                    },
                    {
                      name: "answer",
                      type: "richText",
                      label: "Válasz",
                      required: true,
                      editor: lexicalEditor(),
                      localized: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
