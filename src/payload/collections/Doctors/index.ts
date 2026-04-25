import { CollectionConfig, slugField } from "payload"
import slugify from "slugify"

export const Doctors: CollectionConfig = {
  slug: "doctors",
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data?.slug) {
          data.slug = slugify(data.slug, { locale: "hu", lower: true, strict: true })
        }
        return data
      },
    ],
  },
  labels: {
    singular: "Orvos",
    plural: "Orvosok",
  },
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
          localized: true,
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
          localized: true,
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
      label: "Bemutatkozás",
      type: "group",
      fields: [
        {
          name: "sectionLabel",
          type: "text",
          defaultValue: "Bemutatkozás",
          required: true,
          localized: true,
        },
        {
          name: "introductionText",
          type: "richText",
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: "qualificationsSection",
      type: "group",
      label: "Képesítések",
      fields: [
        {
          name: "sectionLabel",
          type: "text",
          defaultValue: "Szakmai irányultság",
          required: true,
          localized: true,
        },
        {
          name: "qualifications",
          type: "array",
          admin: {
            components: {
              RowLabel: "@/payload/admin/RowLabels#QualificationRowLabel",
            },
          },
          fields: [
            {
              name: "qualification",
              type: "text",
              required: true,
              localized: true,
            },
          ],
        },
      ],
    },
  ],
}
