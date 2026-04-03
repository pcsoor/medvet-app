import { Field } from "payload"

import { linkGroupField } from "@/payload/fields/linkGroupField"

export const Hero: Field = {
  name: "hero",
  type: "group",
  fields: [
    {
      name: "type",
      type: "select",
      defaultValue: "lowImpact",
      label: "Típus",
      options: [
        {
          label: "Nincs",
          value: "none",
        },
        {
          label: "Egyszerű",
          value: "lowImpact",
        },
        {
          label: "Kiemelt",
          value: "highImpact",
        },
      ],
      required: true,
    },
    {
      name: "heading",
      label: "Címsor",
      type: "text",
      localized: true,
      admin: {
        condition: (_, siblingData) => siblingData?.type !== "none",
      },
      validate: (
        value: string | null | undefined,
        { siblingData }: { siblingData?: { type?: string } },
      ) => {
        if (siblingData?.type !== "none" && !value) {
          return "Heading is required"
        }
        return true
      },
    },
    {
      name: "subheading",
      label: "Alcím",
      type: "text",
      localized: true,
      admin: {
        condition: (_, siblingData) => siblingData?.type !== "none",
      },
    },
    {
      name: "image",
      label: "Kép",
      type: "upload",
      relationTo: "media",
      admin: {
        condition: (_, siblingData) => siblingData?.type !== "none",
      },
      validate: (value: unknown, { siblingData }: { siblingData?: { type?: string } }) => {
        if (siblingData?.type !== "none" && !value) {
          return "Image is required"
        }
        return true
      },
    },
    linkGroupField({
      overrides: {
        maxRows: 2,
        admin: {
          initCollapsed: true,
          condition: (_, siblingData) => siblingData?.type !== "none",
        },
      },
    }),
    {
      name: "backButton",
      type: "group",
      label: "Vissza gomb",
      admin: {
        condition: (_, siblingData) => siblingData?.type === "lowImpact",
      },
      fields: [
        {
          name: "enabled",
          type: "checkbox",
          label: "Vissza gomb megjelenítése",
          defaultValue: false,
        },
        {
          name: "label",
          type: "text",
          label: "Gomb felirata",
          defaultValue: "Vissza",
          localized: true,
          admin: {
            condition: (_, siblingData) => siblingData?.enabled,
          },
        },
        {
          name: "url",
          type: "text",
          label: "Egyedi URL (opcionális)",
          admin: {
            condition: (_, siblingData) => siblingData?.enabled,
          },
        },
      ],
    },
  ],
}
