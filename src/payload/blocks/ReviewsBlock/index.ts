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
    },
    {
      name: "highlightedWord",
      type: "text",
      label: "Kiemelt szó",
      admin: {
        description: "A címsor egy szava, ami ki lesz emelve (pl. arany színnel)",
      },
    },
  ],
}
