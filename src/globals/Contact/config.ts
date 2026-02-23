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
    {
      type: "collapsible",
      label: "Kapcsolat oldal szövegek",
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: "formHeading",
          type: "text",
          label: "Űrlap cím",
          defaultValue: "Írjon nekünk",
        },
        {
          name: "formSuccessMessage",
          type: "text",
          label: "Sikeres küldés üzenet",
          defaultValue: "Köszönjük megkeresését! Hamarosan felvesszük Önnel a kapcsolatot.",
        },
        {
          type: "row",
          fields: [
            {
              name: "addressTitle",
              type: "text",
              label: "Cím kártya címe",
              defaultValue: "Keresse fel rendelőnket",
              admin: { width: "50%" },
            },
            {
              name: "phoneTitle",
              type: "text",
              label: "Telefon kártya címe",
              defaultValue: "Hívjon bennünket",
              admin: { width: "50%" },
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "hoursTitle",
              type: "text",
              label: "Nyitvatartás kártya címe",
              defaultValue: "Nyitvatartás",
              admin: { width: "50%" },
            },
            {
              name: "emailTitle",
              type: "text",
              label: "Email kártya címe",
              defaultValue: "Írjon e-mailt",
              admin: { width: "50%" },
            },
          ],
        },
        {
          name: "emailNote",
          type: "text",
          label: "Email megjegyzés",
          defaultValue: "1-2 munkanapon belül válaszolunk Önnek",
        },
      ],
    },
  ],
}
