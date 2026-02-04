import { Field } from "payload"

export const navLinkFields: Field[] = [
  {
    name: "label",
    type: "text",
    required: true,
  },
  {
    name: "linkType",
    type: "radio",
    defaultValue: "reference",
    options: [
      {
        label: "Internal link",
        value: "reference",
      },
      {
        label: "Custom URL",
        value: "custom",
      },
    ],
    admin: {
      layout: "horizontal",
    },
  },
  {
    name: "destination",
    type: "relationship",
    relationTo: "pages",
    admin: {
      condition: (_, siblingData) => siblingData?.linkType === "reference",
    },
  },
  {
    name: "url",
    type: "text",
    label: "Custom URL",
    admin: {
      condition: (_, siblingData) => siblingData?.linkType === "custom",
    },
  },
  {
    name: "newTab",
    type: "checkbox",
    defaultValue: false,
  },
]
