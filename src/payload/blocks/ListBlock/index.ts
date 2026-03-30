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
    },
    {
      name: "subheading",
      label: "Alcím",
      type: "textarea",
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
