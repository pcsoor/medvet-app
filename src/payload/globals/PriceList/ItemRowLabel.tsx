"use client"

import { useRowLabel } from "@payloadcms/ui"

export const ItemRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ name: string }>()
  return <>{data.name || `Tétel ${rowNumber}`}</>
}
