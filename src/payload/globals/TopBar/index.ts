import { GlobalConfig } from "payload"

export const TopBar: GlobalConfig = {
  slug: "top-bar",
  label: "Felső sáv",
  access: {
    read: () => true,
  },
  admin: {
    group: "Oldal felépítés",
    description:
      "Az oldal tetején megjelenő sáv. Az elérhetőségi adatok az Elérhetőség menüpontban szerkeszthetőek.",
  },
  fields: [
    {
      name: "isEnabled",
      type: "checkbox",
      label: "Show Top Bar",
      defaultValue: true,
    },
    {
      name: "socialLink",
      type: "group",
      label: "Social media Link",
      fields: [
        {
          name: "icon",
          type: "upload",
          relationTo: "media",
          label: "Icon",
          required: false,
        },
        {
          name: "text",
          type: "text",
          label: "Link Text",
          defaultValue: "Follow Us",
          required: true,
          localized: true,
        },
        {
          name: "url",
          type: "text",
          label: "Social media URL",
          required: true,
        },
      ],
    },
  ],
}
