export const DAY_KEYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const

export type DayKey = (typeof DAY_KEYS)[number]

const translations: Record<string, Record<DayKey, string>> = {
  hu: {
    Monday: "Hétfő",
    Tuesday: "Kedd",
    Wednesday: "Szerda",
    Thursday: "Csütörtök",
    Friday: "Péntek",
    Saturday: "Szombat",
    Sunday: "Vasárnap",
  },
  en: {
    Monday: "Monday",
    Tuesday: "Tuesday",
    Wednesday: "Wednesday",
    Thursday: "Thursday",
    Friday: "Friday",
    Saturday: "Saturday",
    Sunday: "Sunday",
  },
}

function getMap(locale: string): Record<DayKey, string> {
  return translations[locale] || translations.hu
}

export function getLocalizedDayNames(locale: string): string[] {
  const map = getMap(locale)
  return DAY_KEYS.map((key) => map[key])
}

export function translateDay(day: string, locale: string): string {
  const map = getMap(locale)
  return map[day as DayKey] || day
}

export function translateDayRange(days: string, locale: string): string {
  if (days.includes(" - ")) {
    const [start, end] = days.split(" - ")
    return `${translateDay(start, locale)} - ${translateDay(end, locale)}`
  }
  return translateDay(days, locale)
}
