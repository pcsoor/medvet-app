import { Block } from "payload"
import { lexicalEditor } from "@payloadcms/richtext-lexical"

export const Content: Block = {
  slug: "content",
  labels: {
    singular: "Tartalom",
    plural: "Tartalmak",
  },
  fields: [
    {
      name: "richText",
      type: "richText",
      label: "Tartalom",
      editor: lexicalEditor(),
      required: true,
    },
  ],
}
