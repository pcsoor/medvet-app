import { CollectionConfig, slugField } from "payload"

import { AccordionBlock } from "@/payload/blocks/AccordionBlock"
import { Calendar } from "@/payload/blocks/CalendarBlock"
import { ContactSection } from "@/payload/blocks/ContactBlock"
import { Content } from "@/payload/blocks/ContentBlock"
import { Hero } from "@/payload/blocks/HeroBlock"
import { ImageText } from "@/payload/blocks/ImageTextBlock"
import { List } from "@/payload/blocks/ListBlock"
import { PriceListBlock } from "@/payload/blocks/PriceListBlock"
import { ReviewsBlock } from "@/payload/blocks/ReviewsBlock"
import { previousSlugsField, rememberPreviousSlug } from "@/payload/fields/previousSlugs"
import { normalizeSlug, slugifyField } from "@/utilities/toSlug"

export const Pages: CollectionConfig = {
  slug: "pages",
  hooks: {
    // Order matters: normalize first, then compare with the saved slug.
    beforeChange: [normalizeSlug, rememberPreviousSlug],
  },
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
          localized: true,
          admin: {
            description: "Belső használatra (admin felületen jelenik meg)",
          },
        },
        slugField({ localized: true, slugify: slugifyField }),
        previousSlugsField({ localized: true }),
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
          localized: true,
          admin: {
            condition: (_, siblingData) => siblingData?.enabled,
          },
        },
        {
          name: "subheading",
          type: "textarea",
          label: "Alcím",
          localized: true,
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
      blocks: [
        List,
        Calendar,
        Content,
        ImageText,
        ContactSection,
        PriceListBlock,
        ReviewsBlock,
        AccordionBlock,
      ],
    },
  ],
}
