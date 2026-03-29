import type { CollectionConfig } from "payload"

export const Index: CollectionConfig = {
  slug: "users",
  labels: {
    singular: "Fálhasználó",
    plural: "Felhasználók",
  },
  admin: {
    useAsTitle: "email",
  },
  auth: true,
  fields: [
    // Email added by default
    // Add more fields as needed
  ],
}
