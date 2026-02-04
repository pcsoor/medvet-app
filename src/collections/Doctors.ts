import { CollectionConfig, slugField } from "payload"

export const Doctors: CollectionConfig = {
  slug: "doctors",
  admin: {
    useAsTitle: "fullName",
    defaultColumns: ["fullName", "position", "sortOrder", "updatedAt"],
  },
  defaultSort: "sortOrder",
  access: {
    read: () => true,
  },
  fields: [
    slugField(),
    {
      type: "row",
      fields: [
        {
          name: "fullName",
          label: "Teljes név",
          type: "text",
          required: true,
        },
        {
          name: "shortName",
          type: "text",
          label: "Rövid név",
          admin: {
            description: "Pontosan úgy írd be, ahogy a Google Naptárban szerepel (pl. Pisti)",
          },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "position",
          type: "text",
          label: "Beosztás",
          required: true,
          admin: {
            width: "50%",
          },
        },
        {
          name: "sortOrder",
          type: "number",
          label: "Sorrend",
          defaultValue: 0,
          admin: {
            width: "25%",
            description: "Kisebb szám = előrébb jelenik meg",
          },
        },
      ],
    },
    {
      name: "photo",
      type: "upload",
      label: "Profilkép",
      relationTo: "media",
      required: true,
    },
    {
      name: "introductionSection",
      label: "Introduction",
      type: "group",
      fields: [
        {
          name: "sectionLabel",
          type: "text",
          defaultValue: "Bemutatkozás",
          required: true,
        },
        {
          name: "introductionText",
          type: "textarea",
          required: true,
        },
      ],
    },
    {
      name: "qualificationsSection",
      type: "group",
      label: "Qualifications",
      fields: [
        {
          name: "sectionLabel",
          type: "text",
          defaultValue: "Szakmai irányultság",
          required: true,
        },
        {
          name: "qualifications",
          type: "array",
          fields: [
            {
              name: "qualification",
              type: "text",
              required: true,
            },
          ],
        },
      ],
    },
  ],
}
