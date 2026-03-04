import { ArrayField, deepMerge, Field } from "payload"

import { link } from "./link"

import type { LinkAppearances } from "./link"

type LinkGroupType = (options?: {
  appearances?: LinkAppearances[] | false
  overrides?: Partial<ArrayField>
}) => Field

export const linkGroup: LinkGroupType = ({ appearances, overrides = {} } = {}) => {
  const generatedLinkGroup: Field = {
    name: "links",
    type: "array",
    fields: [
      link({
        appearances,
      }),
    ],
    admin: {
      initCollapsed: true,
      components: {
        RowLabel: "@/fields/RowLabels#LinkGroupRowLabel",
      },
    },
  }

  return deepMerge(generatedLinkGroup, overrides)
}
