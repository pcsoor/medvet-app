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
      maxRows: 25,
      labels: {
        singular: "Árcsoport",
        plural: "Árcsoportok",
      },
      admin: {
        description: "Maximum 25 árcsoport hozható létre",
        initCollapsed: true,
        components: {
          RowLabel: "@/payload/globals/PriceList/GroupRowLabel#GroupRowLabel",
        },
      },
      fields: [
        {
          name: "groupName",
          type: "text",
          label: "Csoport neve",
          required: true,
          localized: true,
          admin: {
            description: "Pl. 'Alapvizsgálatok', 'Sebészet', 'Fogászat'",
          },
        },
        {
          name: "icon",
          type: "upload",
          relationTo: "media",
          label: "Ikon",
          admin: {
            description: "Opcionális ikon a csoportnév előtt (ajánlott: SVG vagy kis PNG)",
          },
        },
        {
          name: "groupDescription",
          type: "text",
          label: "Csoport leírása",
          localized: true,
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
            initCollapsed: true,
            components: {
              RowLabel: "@/payload/globals/PriceList/ItemRowLabel#ItemRowLabel",
            },
          },
          fields: [
            {
              name: "name",
              type: "text",
              label: "Szolgáltatás neve",
              required: true,
              localized: true,
            },
            {
              name: "note",
              type: "text",
              label: "Megjegyzés",
              localized: true,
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
