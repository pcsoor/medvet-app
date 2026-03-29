import { Block } from "payload"

export const ContactSection: Block = {
  slug: "contactSection",
  labels: {
    singular: "Kapcsolat szekció",
    plural: "Kapcsolat szekciók",
  },
  fields: [
    {
      name: "mapZoom",
      type: "number",
      label: "Térkép nagyítás",
      defaultValue: 15,
      min: 1,
      max: 20,
      admin: {
        description: "Google Maps nagyítási szint (1-20)",
      },
    },
  ],
}
