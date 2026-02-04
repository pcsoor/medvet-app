import { Block } from "payload"

export const List: Block = {
  slug: "list",
  labels: {
    singular: "List",
    plural: "Lists",
  },
  fields: [
    {
      name: "heading",
      type: "text",
    },
    {
      name: "subheading",
      type: "textarea",
    },
    {
      name: "collectionToDisplay",
      type: "select",
      options: [
        { label: "Doctors", value: "doctors" },
        { label: "Services", value: "services" },
      ],
    },
    {
      name: "limit",
      type: "number",
      defaultValue: 3,
    },
  ],
}
