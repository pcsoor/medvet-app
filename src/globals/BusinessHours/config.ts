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
  label: "Business Hours",
  fields: [
    {
      name: "days",
      type: "array",
      label: "Operating hours",
      minRows: 1,
      maxRows: 7,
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
          label: "Closed for the day",
          defaultValue: false,
          admin: { width: "20%" },
        },
        {
          name: "slots",
          type: "array",
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "openingTime",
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
  ],
}
