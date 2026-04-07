import { lexicalEditor } from "@payloadcms/richtext-lexical"
import { Block } from "payload"

export const ImageText: Block = {
  slug: "imageText",
  labels: {
    singular: "Kép és szöveg",
    plural: "Kép és szöveg blokkok",
  },
  fields: [
    {
      name: "orientation",
      type: "select",
      label: "Elrendezés",
      defaultValue: "imageLeft",
      required: true,
      options: [
        { label: "Kép balra, szöveg jobbra", value: "imageLeft" },
        { label: "Kép jobbra, szöveg balra", value: "imageRight" },
      ],
    },
    {
      name: "image",
      type: "upload",
      label: "Kép",
      relationTo: "media",
      required: true,
    },
    {
      name: "richText",
      type: "richText",
      label: "Szöveg",
      editor: lexicalEditor(),
      required: true,
      localized: true,
    },
  ],
}
