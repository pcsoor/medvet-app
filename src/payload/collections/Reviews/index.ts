import { CollectionConfig } from "payload"
import slugify from "slugify"

export const Reviews: CollectionConfig = {
  slug: "reviews",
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
    singular: "Review",
    plural: "Reviews",
  },
  admin: {
    useAsTitle: "authorName",
  },
  defaultSort: "displayOrder",
  access: {
    read: () => true,
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "authorName",
          type: "text",
          label: "Értékelő neve",
          required: true,
        },
        {
          name: "profilePhoto",
          type: "upload",
          relationTo: "media",
          label: "Profilkép",
          admin: {
            width: "50%",
          },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "rating",
          type: "number",
          label: "Értékelés",
          required: true,
          min: 1,
          max: 5,
          admin: {
            width: "25%",
          },
        },
        {
          name: "displayOrder",
          type: "number",
          label: "Sorrend",
          defaultValue: 0,
          admin: {
            width: "25%",
          },
        },
        {
          name: "isVisible",
          type: "checkbox",
          label: "Látható a weboldalon",
          defaultValue: true,
          admin: {
            width: "50%",
          },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "text",
          type: "textarea",
          label: "Értékelés szövege",
          maxLength: 350,
          localized: true,
        },
      ],
    },
  ],
}
