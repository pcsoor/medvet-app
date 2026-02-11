import { GlobalConfig } from "payload"

import { navLinkFields } from "@/fields/navLink"

export const Footer: GlobalConfig = {
  slug: "footer",
  label: "Footer",
  fields: [
    {
      name: "copyrightText",
      type: "text",
      label: "Copyright Text",
    },
    {
      name: "links",
      type: "array",
      label: "Links",
      fields: navLinkFields,
    },
  ],
}
