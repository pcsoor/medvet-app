import { Block } from "payload"

export const ReviewsBlock: Block = {
  slug: "reviews",
  // The "reviews" collection already owns the GraphQL type name "Reviews".
  // Without a distinct name the GraphQL schema fails to build on every request.
  interfaceName: "ReviewsBlock",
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
