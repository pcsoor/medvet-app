import { Doctor } from "@/payload-types"

export interface ParsedShift {
  name: string
  startHour: number
  endHour: number
  isMorning: boolean
  isAfternoon: boolean
  displayTime: string
  timeRanges: { startHour: number; endHour: number }[]
}

export interface DoctorScheduleEntry extends ParsedShift {
  fullProfile: Doctor | null
  isCurrentlyIn: boolean
}

export interface TimeSlot {
  id: string
  openingTime: string
  closingTime: string
  openingHour: number
  closingHour: number
}

export interface DaySchedule {
  dayName: string
  dayNameShort: string
  date: Date
  dateString: string // YYYY-MM-DD
  isClosed: boolean
  slots: SlotWithDoctors[]
  specialLabel?: string
}

export interface SlotWithDoctors {
  slot: TimeSlot
  doctors: DoctorInSlot[]
}

export interface DoctorInSlot {
  name: string
  shortName: string
  position: string
  fullProfile: Doctor | null
  sortOrder: number
}

export interface WeekSchedule {
  weekOffset: number
  weekRange: string
  isCurrentWeek: boolean
  days: DaySchedule[]
}
