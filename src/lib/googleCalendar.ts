import { google, calendar_v3 } from "googleapis"

import { ParsedShift } from "@/types/calendar"

const SCOPES = ["https://www.googleapis.com/auth/calendar.readonly"]

/**
 * Format date as YYYY-MM-DD in local timezone (not UTC)
 */
function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

/**
 * Get the start and end dates for a week based on offset from current week
 * @param weekOffset 0 = current week, -1 = previous week, 1 = next week
 */
export function getWeekRange(weekOffset: number = 0): { start: Date; end: Date } {
  const now = new Date()
  const currentDay = now.getDay()
  // Adjust for Monday as first day of week (0 = Sunday in JS)
  const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay

  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() + mondayOffset + weekOffset * 7)
  startOfWeek.setHours(0, 0, 0, 0)

  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)

  return { start: startOfWeek, end: endOfWeek }
}

/**
 * Format a date range for display (e.g., "Jan. 13 - 19")
 */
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

export async function getCalendarEventsForWeek(weekOffset: number = 0): Promise<CalendarEvent[]> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  let key = process.env.GOOGLE_PRIVATE_KEY
  const calendarId = process.env.GOOGLE_CALENDAR_ID

  if (!email || !key || !calendarId) {
    throw new Error("Missing Google Calendar Environment Variables")
  }

  if (key.startsWith('"') && key.endsWith('"')) {
    key = key.slice(1, -1)
  }

  key = key.replace(/\\n/g, "\n")

  console.log("Key length:", key.length)
  console.log("Starts with:", key.substring(0, 30))
  console.log("Ends with:", key.substring(key.length - 30))
  console.log("Has literal \\n?", key.includes("\\n"))
  console.log("Has real newline?", key.includes("\n"))

  const auth = new google.auth.JWT({
    email: email,
    key: key,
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
      // Handle all-day events (date) vs timed events (dateTime)
      // For all-day events, Google returns date in YYYY-MM-DD format (local)
      // For timed events, parse the dateTime and format in local timezone
      let startDate: string
      if (item.start?.date) {
        // All-day event - date is already in YYYY-MM-DD local format
        startDate = item.start.date
      } else if (item.start?.dateTime) {
        // Timed event - parse and format in local timezone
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

// Keep the old function for backward compatibility
export async function getCalendarEvents() {
  const events = await getCalendarEventsForWeek(0)
  // Filter to today only for backward compatibility
  const today = formatLocalDate(new Date())
  return events.filter((e) => e.date === today)
}

/**
 * Parse a clinic shift from a calendar event summary
 * Returns null if the event doesn't contain a valid time pattern (e.g., "9-14")
 * This filters out non-shift events like "Pisti szabadság"
 */
export function parseClinicShift(summary: string): ParsedShift | null {
  const cleanSummary = summary.trim()

  const timeRegex = /(\d{1,2})\s*-\s*(\d{1,2})/
  const match = cleanSummary.match(timeRegex)

  // If no time pattern found, skip this event entirely
  if (!match) {
    return null
  }

  // Extract the name (everything before the time pattern)
  let name = cleanSummary.substring(0, match.index).trim()

  // Strip trailing dashes, parentheses, and whitespace
  name = name.replace(/[-()]+$/, "").trim()
  // Also remove any remaining parentheses
  name = name.replace(/[()]/g, "").trim()

  const startHour = parseInt(match[1], 10)
  const endHour = parseInt(match[2], 10)

  const isMorning = startHour < 13
  const isAfternoon = endHour > 15

  return {
    name,
    startHour,
    endHour,
    isMorning,
    isAfternoon,
    displayTime: `${startHour}:00 - ${endHour}:00`,
  }
}
