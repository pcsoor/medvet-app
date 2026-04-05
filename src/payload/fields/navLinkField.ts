import { Field } from "payload"

export const navLinkFields: Field[] = [
  {
    name: "label",
    label: "Felirat",
    type: "text",
    required: true,
    localized: true,
  },
  {
    name: "linkType",
    type: "radio",
    defaultValue: "reference",
    options: [
      {
        label: "Belső link",
        value: "reference",
      },
      {
        label: "Egyéni URL",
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
    label: "Hivatkozott oldal",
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
    label: "Megnyitás új lapon",
    type: "checkbox",
    defaultValue: false,
  },
]
