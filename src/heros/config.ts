import { Field } from "payload"

import { linkGroup } from "@/fields/linkGroup"

export const Hero: Field = {
  name: "hero",
  type: "group",
  fields: [
    {
      name: "type",
      type: "select",
      defaultValue: "lowImpact",
      label: "Type",
      options: [
        {
          label: "None",
          value: "none",
        },
        {
          label: "Low Impact",
          value: "lowImpact",
        },
        {
          label: "High Impact",
          value: "highImpact",
        },
      ],
      required: true,
    },
    {
      name: "heading",
      type: "text",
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
      type: "text",
      admin: {
        condition: (_, siblingData) => siblingData?.type !== "none",
      },
    },
    {
      name: "image",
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
    linkGroup({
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
      label: "Back Button",
      admin: {
        condition: (_, siblingData) => siblingData?.type === "lowImpact",
      },
      fields: [
        {
          name: "enabled",
          type: "checkbox",
          label: "Show Back Button",
          defaultValue: false,
        },
        {
          name: "label",
          type: "text",
          label: "Button Label",
          defaultValue: "Vissza",
          admin: {
            condition: (_, siblingData) => siblingData?.enabled,
          },
        },
        {
          name: "url",
          type: "text",
          label: "Custom URL (optional)",
          admin: {
            description: "Leave empty to use browser back navigation",
            condition: (_, siblingData) => siblingData?.enabled,
          },
        },
      ],
    },
  ],
}
