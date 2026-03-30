import { GlobalConfig } from "payload"

import { navLinkFields } from "@/payload/fields/navLinkField"

export const Footer: GlobalConfig = {
  slug: "footer",
  label: "Lábléc",
  access: {
    read: () => true,
  },
  admin: {
    group: "Oldal felépítés",
  },
  fields: [
    {
      name: "description",
      type: "textarea",
      label: "Leírás",
      admin: {
        description: "A cég neve alatt megjelenő rövid leírás",
      },
    },
    {
      type: "row",
      fields: [
        {
          name: "contactColumnTitle",
          type: "text",
          label: "Elérhetőségek oszlop cím",
          defaultValue: "Elérhetőségek",
          admin: { width: "33%" },
        },
        {
          name: "hoursColumnTitle",
          type: "text",
          label: "Nyitvatartás oszlop cím",
          defaultValue: "Nyitvatartás",
          admin: { width: "33%" },
        },
        {
          name: "linksColumnTitle",
          type: "text",
          label: "Linkek oszlop cím",
          defaultValue: "Linkek",
          admin: { width: "33%" },
        },
      ],
    },
    {
      name: "copyrightText",
      type: "text",
      label: "Copyright szöveg",
    },
    {
      type: "row",
      fields: [
        {
          name: "developedByText",
          type: "text",
          label: "A weboldal készítette szöveg",
        },
        {
          name: "developerText",
          type: "text",
          label: "A fejlesztő neve",
        },
        {
          name: "developerReferenceUrl",
          type: "text",
          label: "Link",
        },
      ],
    },
    {
      name: "links",
      type: "array",
      label: "Linkek",
      admin: {
        components: {
          RowLabel: "@/payload/admin/RowLabels#LabelRowLabel",
        },
      },
      fields: navLinkFields,
    },
  ],
}
