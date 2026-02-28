import { GlobalConfig } from "payload"

export const PriceList: GlobalConfig = {
  slug: "price-list",
  label: "Árlista",
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "groups",
      type: "array",
      label: "Árcsoportok",
      maxRows: 3,
      labels: {
        singular: "Árcsoport",
        plural: "Árcsoportok",
      },
      admin: {
        description: "Maximum 3 árcsoport hozható létre",
        initCollapsed: false,
      },
      fields: [
        {
          name: "groupName",
          type: "text",
          label: "Csoport neve",
          required: true,
          admin: {
            description: "Pl. 'Alapvizsgálatok', 'Sebészet', 'Fogászat'",
          },
        },
        {
          name: "groupDescription",
          type: "text",
          label: "Csoport leírása",
          admin: {
            description: "Rövid leírás a fejlécben (opcionális)",
          },
        },
        {
          name: "items",
          type: "array",
          label: "Tételek",
          labels: {
            singular: "Tétel",
            plural: "Tételek",
          },
          admin: {
            initCollapsed: false,
          },
          fields: [
            {
              name: "name",
              type: "text",
              label: "Szolgáltatás neve",
              required: true,
            },
            {
              name: "note",
              type: "text",
              label: "Megjegyzés",
              admin: {
                description: "Opcionális rövid megjegyzés (pl. 'fajta és méret függvényében')",
              },
            },
            {
              name: "price",
              type: "text",
              label: "Ár",
              required: true,
              admin: {
                description: "Pl. '5 000 Ft', '15 000 Ft-tól', 'egyedi árazás'",
              },
            },
          ],
        },
      ],
    },
  ],
}
