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
      localized: true,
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
          localized: true,
          label: "Elérhetőségek oszlop cím",
          defaultValue: "Elérhetőségek",
          admin: { width: "33%" },
        },
        {
          name: "hoursColumnTitle",
          type: "text",
          localized: true,
          label: "Nyitvatartás oszlop cím",
          defaultValue: "Nyitvatartás",
          admin: { width: "33%" },
        },
        {
          name: "linksColumnTitle",
          type: "text",
          localized: true,
          label: "Linkek oszlop cím",
          defaultValue: "Linkek",
          admin: { width: "33%" },
        },
      ],
    },
    {
      name: "copyrightText",
      type: "text",
      localized: true,
      label: "Copyright szöveg",
    },
    {
      type: "row",
      fields: [
        {
          name: "developedByText",
          type: "text",
          localized: true,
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
