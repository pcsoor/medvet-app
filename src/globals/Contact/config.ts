import { GlobalConfig } from "payload"

export const Contact: GlobalConfig = {
  slug: "contact",
  label: "Elérhetőség",
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "companyName",
      type: "text",
      label: "Cég neve",
      required: true,
      defaultValue: "Med.Vet. Állatorvosi Rendelő",
      admin: {
        description: "Megjelenik a footerben, az oldal címében és a meta adatokban",
      },
    },
    {
      type: "row",
      fields: [
        {
          name: "phoneNumber",
          type: "text",
          label: "Telefonszám",
          required: true,
          admin: { width: "50%" },
        },
        {
          name: "email",
          type: "email",
          label: "Email cím",
          required: true,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "address",
      type: "text",
      label: "Lakcím",
      required: true,
    },
    {
      name: "googleMapsUrl",
      type: "text",
      label: "Google Maps URL (opcionális)",
      admin: {
        description: "Hagyd üresen ha azt szeretnéd, hogy a lakcím mezőből generálja ki",
      },
    },
  ],
}
