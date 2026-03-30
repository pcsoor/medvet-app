import { GlobalConfig, Validate } from "payload"

const timeValidate: Validate = (val) => {
  const timeRegex = /^([01]\d|2[0-3]):?([0-5]\d)$/

  if (typeof val === "string" && timeRegex.test(val)) {
    return true
  }

  if (!val) return true

  return "Please enter a valid time (HH:MM)"
}

export const BusinessHours: GlobalConfig = {
  slug: "business-hours",
  label: "Nyitvatartás",
  admin: {
    group: "Beállítások",
  },
  fields: [
    {
      name: "days",
      type: "array",
      label: "Nyitvatartási idők",
      minRows: 1,
      maxRows: 7,
      admin: {
        components: {
          RowLabel: "@/payload/admin/RowLabels#DayRowLabel",
        },
      },
      fields: [
        {
          name: "day",
          type: "select",
          options: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          admin: { width: "30%" },
        },
        {
          name: "closed",
          type: "checkbox",
          label: "Zárva",
          defaultValue: false,
          admin: { width: "20%" },
        },
        {
          name: "slots",
          type: "array",
          admin: {
            initCollapsed: true,
            components: {
              RowLabel: "@/payload/admin/RowLabels#TimeSlotRowLabel",
            },
          },
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "openingTime",
                  label: "Nyitás",
                  type: "text",
                  validate: timeValidate,
                  admin: {
                    width: "25%",
                    condition: (data, siblingData) => !siblingData.closed,
                    placeholder: "09:00",
                  },
                },
                {
                  name: "closingTime",
                  label: "Zárás",
                  type: "text",
                  validate: timeValidate,
                  admin: {
                    width: "25%",
                    condition: (data, siblingData) => !siblingData.closed,
                    placeholder: "17:00",
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: "specialDays",
      type: "array",
      label: "Speciális napok",
      admin: {
        description: "Dátum-specifikus nyitvatartás (pl. ünnepnapok, rendkívüli nyitvatartás)",
        components: {
          RowLabel: "@/payload/admin/RowLabels#SpecialDayRowLabel",
        },
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "date",
              type: "date",
              label: "Dátum",
              required: true,
              admin: {
                width: "30%",
                date: {
                  pickerAppearance: "dayOnly",
                  displayFormat: "yyyy-MM-dd",
                },
              },
            },
            {
              name: "label",
              type: "text",
              label: "Megnevezés",
              admin: {
                width: "30%",
                placeholder: "pl. Nemzeti ünnep",
              },
            },
            {
              name: "closed",
              type: "checkbox",
              label: "Zárva",
              defaultValue: false,
              admin: { width: "20%" },
            },
          ],
        },
        {
          name: "slots",
          type: "array",
          label: "Időpontok",
          admin: {
            initCollapsed: true,
            condition: (data, siblingData) => !siblingData.closed,
            components: {
              RowLabel: "@/payload/admin/RowLabels#TimeSlotRowLabel",
            },
          },
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "openingTime",
                  label: "Nyitás",
                  type: "text",
                  validate: timeValidate,
                  admin: {
                    width: "25%",
                    placeholder: "09:00",
                  },
                },
                {
                  name: "closingTime",
                  label: "Zárás",
                  type: "text",
                  validate: timeValidate,
                  admin: {
                    width: "25%",
                    placeholder: "12:00",
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
