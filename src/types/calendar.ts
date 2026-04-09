export interface CalendarApiResponse {
  days: DaySchedule[]
  needsBothRows: boolean
  maxSlots: number
  weekRange: string
  navLabels: {
    prevWeek: string
    nextWeek: string
    today: string
    todayAriaLabel: string
    currentWeek: string
    closedLabel: string
    noScheduleLabel: string
    morningLabel: string
    afternoonLabel: string
    errorLabel: string
  }
}

export interface ParsedShift {
  name: string
  startHour: number
  endHour: number
  isMorning: boolean
  isAfternoon: boolean
  displayTime: string
  timeRanges: { startHour: number; endHour: number }[]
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
  dateDay: number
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
  slug: string | null
  sortOrder: number
}
