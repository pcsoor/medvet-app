import { ArrayField, deepMerge, Field } from "payload"

import { linkField } from "./linkField"

import type { LinkAppearances } from "./linkField"

type LinkGroupType = (options?: {
  appearances?: LinkAppearances[] | false
  overrides?: Partial<ArrayField>
}) => Field

export const linkGroupField: LinkGroupType = ({ appearances, overrides = {} } = {}) => {
  const generatedLinkGroup: Field = {
    name: "links",
    type: "array",
    fields: [
      linkField({
        appearances,
      }),
    ],
    admin: {
      initCollapsed: true,
      components: {
        RowLabel: "@/payload/admin/RowLabels#LinkGroupRowLabel",
      },
    },
  }

  return deepMerge(generatedLinkGroup, overrides)
}
