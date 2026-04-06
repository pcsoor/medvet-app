import { Block } from "payload"

export const List: Block = {
  slug: "list",
  labels: {
    singular: "Lista",
    plural: "Listák",
  },
  fields: [
    {
      name: "heading",
      label: "Címsor",
      type: "text",
      localized: true,
    },
    {
      name: "subheading",
      label: "Alcím",
      type: "textarea",
      localized: true,
    },
    {
      name: "collectionToDisplay",
      label: "Megjleneítendő gyűjtemény",
      type: "select",
      options: [
        { label: "Doctors", value: "doctors" },
        { label: "Services", value: "services" },
        { label: "Blog", value: "posts" },
      ],
    },
    {
      name: "limit",
      label: "Darabszám",
      type: "number",
      defaultValue: 5,
    },
  ],
}
