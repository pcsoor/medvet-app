import { lexicalEditor } from "@payloadcms/richtext-lexical"
import { Block } from "payload"

export const AccordionBlock: Block = {
  slug: "accordion",
  labels: {
    singular: "Accordion",
    plural: "Accordion blokkok",
  },
  fields: [
    {
      name: "collapsedByDefault",
      type: "checkbox",
      label: "Alapértelmezetten összecsukva",
      defaultValue: false,
      admin: {
        description: "Ha be van jelölve, az összes elem összecsukva jelenik meg",
      },
    },
    {
      name: "items",
      type: "array",
      label: "Elemek",
      minRows: 1,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: "@/payload/admin/RowLabels#AccordionItemRowLabel",
        },
      },
      fields: [
        {
          name: "title",
          type: "text",
          label: "Cím",
          required: true,
          localized: true,
        },
        {
          name: "content",
          type: "richText",
          label: "Tartalom",
          required: true,
          localized: true,
          editor: lexicalEditor(),
        },
      ],
    },
  ],
}
