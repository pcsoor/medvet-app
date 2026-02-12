import { google, calendar_v3 } from "googleapis"
import { unstable_cache } from "next/cache"

import { ParsedShift } from "@/types/calendar"

const SCOPES = ["https://www.googleapis.com/auth/calendar.readonly"]

function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function getWeekRange(weekOffset: number = 0): { start: Date; end: Date } {
  const now = new Date()
  const currentDay = now.getDay()
  const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay

  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() + mondayOffset + weekOffset * 7)
  startOfWeek.setHours(0, 0, 0, 0)

  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)

  return { start: startOfWeek, end: endOfWeek }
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
  start: Date
  end: Date
}

async function fetchCalendarEventsForWeek(weekOffset: number = 0): Promise<CalendarEvent[]> {
  const base64EncodedServiceAccount = process.env.GOOGLE_SERVICE_ACCOUNT
  const calendarId = process.env.GOOGLE_CALENDAR_ID

  if (!base64EncodedServiceAccount || !calendarId) {
    throw new Error("Missing Google Calendar Environment Variables")
  }

  const decodedServiceAccount = Buffer.from(base64EncodedServiceAccount, "base64").toString("utf-8")
  const credentials = JSON.parse(decodedServiceAccount)

  const auth = new google.auth.JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: SCOPES,
  })

  const calendar = google.calendar({ version: "v3", auth })

  const { start, end } = getWeekRange(weekOffset)

  try {
    const response = await calendar.events.list({
      calendarId: calendarId,
      timeMin: start.toISOString(),
      timeMax: end.toISOString(),
      singleEvents: true,
      orderBy: "startTime",
    })

    const items = response.data.items || []

    return items.map((item: calendar_v3.Schema$Event) => {
      let startDate: string
      if (item.start?.date) {
        startDate = item.start.date
      } else if (item.start?.dateTime) {
        const eventDate = new Date(item.start.dateTime)
        startDate = formatLocalDate(eventDate)
      } else {
        startDate = ""
      }

      const eventStart = new Date(item.start?.dateTime || item.start?.date || "")
      const eventEnd = new Date(item.end?.dateTime || item.end?.date || "")

      return {
        id: item.id || "",
        summary: item.summary || "",
        date: startDate,
        start: eventStart,
        end: eventEnd,
      }
    })
  } catch (error) {
    console.error("Error fetching Google Calendar events:", error)
    return []
  }
}

export const getCalendarEventsForWeek = unstable_cache(
  fetchCalendarEventsForWeek,
  ["google-calendar-events"],
  { revalidate: 300 },
)

export async function getCalendarEvents() {
  const events = await getCalendarEventsForWeek(0)
  const today = formatLocalDate(new Date())
  return events.filter((e) => e.date === today)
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
