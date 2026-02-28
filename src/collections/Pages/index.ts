import { CollectionConfig, slugField } from "payload"

import { Calendar } from "@/blocks/CalendarBlock/config"
import { ContactSection } from "@/blocks/ContactSection/config"
import { Content } from "@/blocks/ContentBlock/config"
import { ImageText } from "@/blocks/ImageTextBlock/config"
import { List } from "@/blocks/ListBlock/config"
import { PriceListBlock } from "@/blocks/PriceListBlock/config"
import { Hero } from "@/heros/config"

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: {
    singular: "Oldal",
    plural: "Oldalak",
  },
  admin: {
    useAsTitle: "title",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "title",
          type: "text",
          label: "Oldal neve",
          admin: {
            description: "Belső használatra (admin felületen jelenik meg)",
          },
        },
        slugField(),
      ],
    },
    Hero,
    {
      name: "pageHeader",
      type: "group",
      label: "Oldal fejléc",
      admin: {
        description: "Opcionális fejléc a hero és a tartalom között",
      },
      fields: [
        {
          name: "enabled",
          type: "checkbox",
          label: "Fejléc megjelenítése",
          defaultValue: false,
        },
        {
          name: "heading",
          type: "text",
          label: "Címsor",
          admin: {
            condition: (_, siblingData) => siblingData?.enabled,
          },
        },
        {
          name: "subheading",
          type: "textarea",
          label: "Alcím",
          admin: {
            condition: (_, siblingData) => siblingData?.enabled,
          },
        },
        {
          name: "centered",
          type: "checkbox",
          label: "Középre igazítás",
          defaultValue: true,
          admin: {
            condition: (_, siblingData) => siblingData?.enabled,
          },
        },
      ],
    },
    {
      name: "layout",
      type: "blocks",
      required: false,
      admin: {
        initCollapsed: true,
      },
      blocks: [List, Calendar, Content, ImageText, ContactSection, PriceListBlock],
    },
  ],
}
