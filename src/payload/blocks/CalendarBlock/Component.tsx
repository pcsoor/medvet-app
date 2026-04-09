import { getLocale } from "next-intl/server"
import { TypedLocale } from "payload"

import { CalendarClient } from "./CalendarClient"

interface CalendarBlockProps {
  scrollToDate?: string | null
}

export async function CalendarBlock({ scrollToDate }: CalendarBlockProps) {
  const locale = (await getLocale()) as TypedLocale

  return (
    <div className="calendar-block-wrapper">
      <CalendarClient locale={locale} scrollToDate={scrollToDate} />
    </div>
  )
}
