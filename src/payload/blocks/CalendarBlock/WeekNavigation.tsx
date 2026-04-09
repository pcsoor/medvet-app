"use client"

import { CalendarCheck, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"

const MIN_WEEK_OFFSET = -4
const MAX_WEEK_OFFSET = 4

interface WeekNavigationLabels {
  prevWeek: string
  nextWeek: string
  today: string
  todayAriaLabel: string
  currentWeek: string
}

interface WeekNavigationProps {
  weekRange: string
  isCurrentWeek: boolean
  currentOffset: number
  labels: WeekNavigationLabels
  onNext: () => void
  onPrev: () => void
  onToday: () => void
  isLoading?: boolean
}

export function WeekNavigation({
  weekRange,
  isCurrentWeek,
  currentOffset,
  labels,
  onNext,
  onPrev,
  onToday,
  isLoading = false,
}: WeekNavigationProps) {
  return (
    <div className="calendar-navigation">
      <button
        className="calendar-nav-button calendar-nav-prev"
        onClick={onPrev}
        disabled={currentOffset <= MIN_WEEK_OFFSET || isLoading}
        aria-label={labels.prevWeek}
      >
        {isLoading ? <Loader2 size={16} className="calendar-spinner" /> : <ChevronLeft size={16} />}
        <span>{labels.prevWeek}</span>
      </button>

      <div className="calendar-week-center">
        <div className="calendar-week-indicator">
          <span className="calendar-week-range">{weekRange}</span>
          {isCurrentWeek && <span className="calendar-week-current">• {labels.currentWeek}</span>}
        </div>

        {!isCurrentWeek && (
          <button
            className="calendar-today-button"
            onClick={onToday}
            disabled={isLoading}
            aria-label={labels.todayAriaLabel}
          >
            <CalendarCheck size={13} />
            <span>{labels.today}</span>
          </button>
        )}
      </div>

      <button
        className="calendar-nav-button calendar-nav-next"
        onClick={onNext}
        disabled={currentOffset >= MAX_WEEK_OFFSET || isLoading}
        aria-label={labels.nextWeek}
      >
        <span>{labels.nextWeek}</span>
        {isLoading ? (
          <Loader2 size={16} className="calendar-spinner" />
        ) : (
          <ChevronRight size={16} />
        )}
      </button>
    </div>
  )
}
