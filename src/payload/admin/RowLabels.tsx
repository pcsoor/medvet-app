"use client"

import { useRowLabel } from "@payloadcms/ui"

export const LabelRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ label: string }>()
  return <>{data.label || `${rowNumber}`}</>
}

export const QuestionRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ question: string }>()
  return <>{data.question || `Kérdés ${rowNumber}`}</>
}

export const StepRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ stepDescription: string }>()
  const truncated = data.stepDescription
    ? data.stepDescription.length > 60
      ? `${data.stepDescription.slice(0, 60)}...`
      : data.stepDescription
    : `Lépés ${rowNumber}`
  return <>{truncated}</>
}

export const QualificationRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ qualification: string }>()
  return <>{data.qualification || `Képesítés ${rowNumber}`}</>
}

export const DayRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ day: string }>()
  return <>{data.day || `Nap ${rowNumber}`}</>
}

export const TimeSlotRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ openingTime: string; closingTime: string }>()
  if (data.openingTime && data.closingTime) {
    return (
      <>
        {data.openingTime} – {data.closingTime}
      </>
    )
  }
  return <>Időpont {rowNumber}</>
}

export const SpecialDayRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ label: string; date: string }>()
  if (data.label) return <>{data.label}</>
  if (data.date) return <>{new Date(data.date).toLocaleDateString("hu-HU")}</>
  return <>Speciális nap {rowNumber}</>
}

export const AccordionItemRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ title: string }>()
  return <>{data.title || `Elem ${rowNumber}`}</>
}

export const LinkGroupRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ link: { label: string } }>()
  return <>{data.link?.label || `Link ${rowNumber}`}</>
}
