import { hasLocale } from "next-intl"
import { getRequestConfig } from "next-intl/server"

import hu from "./messages/hu.json"
import { routing } from "./routing"

type Messages = typeof hu

declare global {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface IntlMessages extends Messages {}
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  }
})
