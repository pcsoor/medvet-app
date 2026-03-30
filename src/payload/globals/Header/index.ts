import { GlobalConfig } from "payload"

import { navLinkFields } from "@/payload/fields/navLinkField"

export const Header: GlobalConfig = {
  slug: "header",
  label: "Fejléc",
  access: {
    read: () => true,
  },
  admin: {
    group: "Oldal felépítés",
  },
  fields: [
    {
      name: "logo",
      label: "Logó",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "links",
      label: "Linkek",
      type: "array",
      admin: {
        components: {
          RowLabel: "@/payload/admin/RowLabels#LabelRowLabel",
        },
      },
      fields: navLinkFields,
      minRows: 1,
      maxRows: 7,
    },
    {
      name: "cta",
      label: "Gomb",
      type: "group",
      fields: navLinkFields,
    },
  ],
}
