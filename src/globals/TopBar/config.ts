import { GlobalConfig } from "payload"

export const TopBar: GlobalConfig = {
  slug: "top-bar",
  label: "Top Bar",
  access: {
    read: () => true,
  },
  admin: {
    description: "Contact information is managed in the Contact Information global.",
  },
  fields: [
    {
      name: "isEnabled",
      type: "checkbox",
      label: "Show Top Bar",
      defaultValue: true,
    },
    {
      name: "socialLink",
      type: "group",
      label: "Social Media Link",
      fields: [
        {
          name: "icon",
          type: "upload",
          relationTo: "media",
          label: "Icon",
          required: false,
        },
        {
          name: "text",
          type: "text",
          label: "Link Text",
          defaultValue: "Follow Us",
          required: true,
        },
        {
          name: "url",
          type: "text",
          label: "Social Media URL",
          required: true,
        },
      ],
    },
  ],
}
