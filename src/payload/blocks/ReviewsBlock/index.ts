import { Block } from "payload"

export const ReviewsBlock: Block = {
  slug: "reviews",
  labels: {
    singular: "Vélemények",
    plural: "Vélemények",
  },
  fields: [
    {
      name: "heading",
      type: "text",
      label: "Címsor",
      localized: true,
    },
  ],
}
