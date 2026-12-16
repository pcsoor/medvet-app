import { TZDate } from "@date-fns/tz"
import { addDays, addWeeks, endOfDay, format, startOfDay, startOfWeek } from "date-fns"
import { google, calendar_v3 } from "googleapis"

import { ParsedShift } from "@/types/calendar"

const SCOPES = ["https://www.googleapis.com/auth/calendar.readonly"]
const TIMEZONE = "Europe/Budapest"
const MAX_RETRIES = 2
const BASE_DELAY_MS = 500
const REQUEST_TIMEOUT_MS = 10_000

let calendarClient: ReturnType<typeof google.calendar> | null = null
let calendarId: string | null = null

function resetCalendarClient() {
  calendarClient = null
  calendarId = null
}

function getCalendarClient() {
  if (calendarClient && calendarId) {
    return { calendar: calendarClient, calendarId }
  }

  const base64EncodedServiceAccount = process.env.GOOGLE_SERVICE_ACCOUNT
  const envCalendarId = process.env.GOOGLE_CALENDAR_ID

  if (!base64EncodedServiceAccount || !envCalendarId) {
    throw new Error("Missing Google Calendar Environment Variables")
  }

  const credentials = JSON.parse(
    Buffer.from(base64EncodedServiceAccount, "base64").toString("utf-8"),
  )

  const auth = new google.auth.JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: SCOPES,
  })

  calendarClient = google.calendar({ version: "v3", auth })
  calendarId = envCalendarId

  return { calendar: calendarClient, calendarId }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Request timed out after ${ms}ms`)), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  let lastError: unknown
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await withTimeout(fn(), REQUEST_TIMEOUT_MS)
    } catch (error) {
      lastError = error
      // Reset the client on auth/network errors so the next attempt gets a fresh connection
      if (attempt < MAX_RETRIES) {
        resetCalendarClient()
        const delay = BASE_DELAY_MS * 2 ** attempt
        await new Promise((resolve) => setTimeout(resolve, delay))
      }
    }
  }
  // All retries exhausted — reset client so the next request starts clean
  resetCalendarClient()
  throw lastError
}

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function getClinicToday(): string {
  return format(new TZDate(new Date(), TIMEZONE), "yyyy-MM-dd")
}

export function getWeekRange(weekOffset: number = 0): { start: Date; end: Date } {
  const now = new TZDate(new Date(), TIMEZONE)
  const weekStart = addWeeks(startOfWeek(now, { weekStartsOn: 1 }), weekOffset)
  return { start: startOfDay(weekStart), end: endOfDay(addDays(weekStart, 6)) }
}

export function formatWeekRange(start: Date, end: Date): string {
  const months = [
    "Jan",
    "Feb",
    "Már",
    "Ápr",
    "Máj",
    "Jún",
    "Júl",
    "Aug",
    "Szep",
    "Okt",
    "Nov",
    "Dec",
  ]
  const startMonth = months[start.getMonth()]
  const startDay = start.getDate()
  const endDay = end.getDate()

  if (start.getMonth() === end.getMonth()) {
    return `${startMonth}. ${startDay} - ${endDay}`
  }

  const endMonth = months[end.getMonth()]
  return `${startMonth}. ${startDay} - ${endMonth}. ${endDay}`
}

export interface CalendarEvent {
  id: string
  summary: string
  date: string // YYYY-MM-DD format
  startISO: string
  endISO: string
}

async function fetchCalendarEventsByDateRange(
  timeMin: string,
  timeMax: string,
): Promise<CalendarEvent[]> {
  const { calendar, calendarId } = getCalendarClient()

  const response = await withRetry(() =>
    calendar.events.list({
      calendarId,
      timeMin,
      timeMax,
      timeZone: TIMEZONE,
      singleEvents: true,
      orderBy: "startTime",
    }),
  )

  const items = response.data.items || []

  return items.map((item: calendar_v3.Schema$Event) => {
    let itemStartDate: string
    if (item.start?.date) {
      itemStartDate = item.start.date
    } else if (item.start?.dateTime) {
      const eventDate = new Date(item.start.dateTime)
      itemStartDate = formatLocalDate(eventDate)
    } else {
      itemStartDate = ""
    }

    return {
      id: item.id || "",
      summary: item.summary || "",
      date: itemStartDate,
      startISO: item.start?.dateTime || item.start?.date || "",
      endISO: item.end?.dateTime || item.end?.date || "",
    }
  })
}

/** After this, the next request triggers a background refresh. */
const FRESH_MS = 5 * 60_000
/**
 * Up to this age, cached events are still served immediately while the
 * refresh runs in the background. Older entries are fetched before responding.
 */
const MAX_STALE_MS = 6 * 60 * 60_000

type CacheEntry = { data: CalendarEvent[]; fetchedAt: number }

const eventCache = new Map<string, CacheEntry>()
/** Requests to Google already in progress, so concurrent visitors share one call. */
const inFlight = new Map<string, Promise<CalendarEvent[]>>()

function evictExpiredEntries() {
  const now = Date.now()
  for (const [key, entry] of eventCache) {
    if (now - entry.fetchedAt >= MAX_STALE_MS) {
      eventCache.delete(key)
    }
  }
}

function getWeekCacheKey(weekOffset: number) {
  const { start, end } = getWeekRange(weekOffset)
  return { start, end, cacheKey: `${formatLocalDate(start)}/${formatLocalDate(end)}` }
}

function refreshWeek(cacheKey: string, start: Date, end: Date): Promise<CalendarEvent[]> {
  const pending = inFlight.get(cacheKey)
  if (pending) return pending

  const request = fetchCalendarEventsByDateRange(start.toISOString(), end.toISOString())
    .then((data) => {
      eventCache.set(cacheKey, { data, fetchedAt: Date.now() })
      return data
    })
    .finally(() => {
      inFlight.delete(cacheKey)
    })

  inFlight.set(cacheKey, request)
  return request
}

/**
 * Returns the week's events using stale-while-revalidate caching.
 *
 * Google Calendar takes ~0.8 s per call. Previously the 5-minute cache had
 * usually expired between visits, so most /api/calendar requests waited for
 * Google. Now a stale entry (up to MAX_STALE_MS old) is returned at once and
 * refreshed in the background, so shift changes still appear within about
 * FRESH_MS of the next visit.
 */
export async function getCalendarEventsForWeek(weekOffset: number = 0): Promise<CalendarEvent[]> {
  const { start, end, cacheKey } = getWeekCacheKey(weekOffset)
  const cached = eventCache.get(cacheKey)
  const age = cached ? Date.now() - cached.fetchedAt : Infinity

  if (cached && age < FRESH_MS) {
    return cached.data
  }

  if (cached && age < MAX_STALE_MS) {
    refreshWeek(cacheKey, start, end).catch((error) => {
      console.error("Background calendar refresh failed:", error)
    })
    return cached.data
  }

  evictExpiredEntries()
  return refreshWeek(cacheKey, start, end)
}

export function prefetchAdjacentWeeks(currentOffset: number): void {
  const MIN_OFFSET = -4
  const MAX_OFFSET = 4
  const offsets = [currentOffset - 1, currentOffset + 1].filter(
    (o) => o >= MIN_OFFSET && o <= MAX_OFFSET,
  )

  for (const offset of offsets) {
    const { cacheKey } = getWeekCacheKey(offset)
    const cached = eventCache.get(cacheKey)
    if (cached && Date.now() - cached.fetchedAt < FRESH_MS) continue

    // Fire-and-forget — don't block the current render
    getCalendarEventsForWeek(offset).catch(() => {})
  }
}

export async function getCalendarEvents() {
  try {
    const events = await getCalendarEventsForWeek(0)
    const today = getClinicToday()
    return events.filter((e) => e.date === today)
  } catch (error) {
    console.error("Error fetching Google Calendar events:", error)
    return []
  }
}

export function parseClinicShift(summary: string): ParsedShift | null {
  const cleanSummary = summary.trim()

  const timeRegex = /(\d{1,2})\s*-\s*(\d{1,2})/g
  const matches = [...cleanSummary.matchAll(timeRegex)]

  if (matches.length === 0) {
    return null
  }

  let name = cleanSummary.substring(0, matches[0].index).trim()
  name = name.replace(/[-();]+$/, "").trim()
  name = name.replace(/[()]/g, "").trim()

  const startHour = parseInt(matches[0][1], 10)
  const endHour = parseInt(matches[matches.length - 1][2], 10)

  const isMorning = matches.some((m) => parseInt(m[1], 10) < 13)
  const isAfternoon = matches.some((m) => parseInt(m[2], 10) > 15)

  const timeRanges = matches.map((m) => ({
    startHour: parseInt(m[1], 10),
    endHour: parseInt(m[2], 10),
  }))

  return {
    name,
    startHour,
    endHour,
    isMorning,
    isAfternoon,
    displayTime: timeRanges.map((r) => `${r.startHour}:00 - ${r.endHour}:00`).join(", "),
    timeRanges,
  }
}
