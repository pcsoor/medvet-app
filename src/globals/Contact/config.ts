import { GlobalConfig } from "payload"

export const Contact: GlobalConfig = {
  slug: "contact",
  label: "Contact Information",
  access: {
    read: () => true,
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "phoneNumber",
          type: "text",
          label: "Phone Number",
          required: true,
          admin: { width: "50%" },
        },
        {
          name: "email",
          type: "email",
          label: "Email Address",
          required: true,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "address",
      type: "text",
      label: "Address",
      required: true,
    },
    {
      name: "googleMapsUrl",
      type: "text",
      label: "Google Maps URL (optional)",
      admin: {
        description: "Leave empty to auto-generate from address",
      },
    },
  ],
}
