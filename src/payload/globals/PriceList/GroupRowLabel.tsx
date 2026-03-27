"use client"

import { useRowLabel } from "@payloadcms/ui"

export const GroupRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ groupName: string }>()
  return <>{data.groupName || `Árcsoport ${rowNumber}`}</>
}
