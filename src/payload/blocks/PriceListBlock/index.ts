import { Block } from "payload"

export const PriceListBlock: Block = {
  slug: "priceList",
  // The "price-list" global already owns the GraphQL type name "PriceList".
  interfaceName: "PriceListBlock",
  labels: {
    singular: "Árlista",
    plural: "Árlisták",
  },
  fields: [],
}
