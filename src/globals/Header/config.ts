import { GlobalConfig } from "payload"

import { navLinkFields } from "@/fields/navLink"

export const Header: GlobalConfig = {
  slug: "header",
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "logo",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "links",
      type: "array",
      fields: navLinkFields,
      minRows: 1,
      maxRows: 7,
    },
    {
      name: "cta",
      label: "Call to Action",
      type: "group",
      fields: navLinkFields,
    },
  ],
}
