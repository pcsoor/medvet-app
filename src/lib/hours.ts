import { getPayload } from "payload"

import config from "@payload-config"

import type { BusinessHour } from "@/payload-types"

type DayEntry = NonNullable<BusinessHour["days"]>[number]
type Slot = NonNullable<DayEntry["slots"]>[number]

export interface MergedHoursEntry {
  days: string // e.g., "Monday - Friday" or "Saturday"
  closed: boolean
  slots: Slot[]
}

const dayTranslations: Record<string, string> = {
  Monday: "Hétfő",
  Tuesday: "Kedd",
  Wednesday: "Szerda",
  Thursday: "Csütörtök",
  Friday: "Péntek",
  Saturday: "Szombat",
  Sunday: "Vasárnap",
}

/**
 * Translates an English day name or day range (e.g. "Monday - Friday")
 * into Hungarian.
 */
export function translateDayRange(days: string): string {
  if (days.includes(" - ")) {
    const [start, end] = days.split(" - ")
    return `${dayTranslations[start] || start} - ${dayTranslations[end] || end}`
  }
  return dayTranslations[days] || days
}

/**
 * Compares two slot arrays to check if they have identical opening hours
 */
const areSlotsEqual = (
  slots1: Slot[] | null | undefined,
  slots2: Slot[] | null | undefined,
): boolean => {
  const s1 = slots1 ?? []
  const s2 = slots2 ?? []

  if (s1.length !== s2.length) return false

  return s1.every(
    (slot, index) =>
      slot.openingTime === s2[index].openingTime && slot.closingTime === s2[index].closingTime,
  )
}

/**
 * Merges consecutive days with identical opening hours into ranges.
 *
 * Example output:
 * - "Monday - Friday" with slots [09:00-12:00, 16:00-20:00]
 * - "Saturday" with slots [16:00-20:00]
 * - "Sunday" closed
 */
export const mergeBusinessHours = (businessHours: BusinessHour): MergedHoursEntry[] => {
  const days = businessHours.days ?? []

  if (days.length === 0) return []

  const result: MergedHoursEntry[] = []
  let currentGroup: { startDay: string; endDay: string; closed: boolean; slots: Slot[] } | null =
    null

  for (const day of days) {
    const dayName = day.day ?? ""
    const isClosed = day.closed ?? false
    const slots = day.slots ?? []

    if (!currentGroup) {
      // Start a new group
      currentGroup = {
        startDay: dayName,
        endDay: dayName,
        closed: isClosed,
        slots,
      }
    } else {
      // Check if this day matches the current group
      const sameClosed = currentGroup.closed === isClosed
      const sameSlots = isClosed ? true : areSlotsEqual(currentGroup.slots, slots)

      if (sameClosed && sameSlots) {
        // Extend the current group
        currentGroup.endDay = dayName
      } else {
        // Save the current group and start a new one
        result.push({
          days:
            currentGroup.startDay === currentGroup.endDay
              ? currentGroup.startDay
              : `${currentGroup.startDay} - ${currentGroup.endDay}`,
          closed: currentGroup.closed,
          slots: currentGroup.slots,
        })

        currentGroup = {
          startDay: dayName,
          endDay: dayName,
          closed: isClosed,
          slots,
        }
      }
    }
  }

  // Don't forget to add the last group
  if (currentGroup) {
    result.push({
      days:
        currentGroup.startDay === currentGroup.endDay
          ? currentGroup.startDay
          : `${currentGroup.startDay} - ${currentGroup.endDay}`,
      closed: currentGroup.closed,
      slots: currentGroup.slots,
    })
  }

  return result
}

/**
 * Formats a merged hours entry into a display string
 * e.g., "Monday - Friday: 09:00 - 12:00, 16:00 - 20:00"
 * or "Sunday: Closed"
 */
export const formatMergedHoursEntry = (entry: MergedHoursEntry): string => {
  if (entry.closed) {
    return `${entry.days}: Closed`
  }

  const slotsStr = entry.slots.map((slot) => `${slot.openingTime} - ${slot.closingTime}`).join(", ")

  return `${entry.days}: ${slotsStr}`
}

export const getBusinessHours = async () => {
  const payload = await getPayload({ config })

  return await payload.findGlobal({
    slug: "business-hours",
  })
}
