"use client"

import { CalendarCheck, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useCallback, useTransition } from "react"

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
}

export function WeekNavigation({
  weekRange,
  isCurrentWeek,
  currentOffset,
  labels,
}: WeekNavigationProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const navigateToWeek = useCallback(
    (offset: number, options?: { scrollToDay?: string }) => {
      const params = new URLSearchParams(searchParams.toString())
      if (offset === 0) {
        params.delete("week")
      } else {
        params.set("week", offset.toString())
      }
      if (options?.scrollToDay) {
        params.set("day", options.scrollToDay)
      } else {
        params.delete("day")
      }
      const queryString = params.toString()
      startTransition(() => {
        router.push(queryString ? `?${queryString}` : window.location.pathname, { scroll: false })
      })
    },
    [router, searchParams],
  )

  return (
    <div className="calendar-navigation">
      <button
        className="calendar-nav-button calendar-nav-prev"
        onClick={() => navigateToWeek(currentOffset - 1)}
        disabled={currentOffset <= MIN_WEEK_OFFSET || isPending}
        aria-label={labels.prevWeek}
      >
        {isPending ? <Loader2 size={16} className="calendar-spinner" /> : <ChevronLeft size={16} />}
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
            onClick={() => {
              const now = new Date()
              const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
              navigateToWeek(0, { scrollToDay: todayStr })
            }}
            disabled={isPending}
            aria-label={labels.todayAriaLabel}
          >
            <CalendarCheck size={13} />
            <span>{labels.today}</span>
          </button>
        )}
      </div>

      <button
        className="calendar-nav-button calendar-nav-next"
        onClick={() => navigateToWeek(currentOffset + 1)}
        disabled={currentOffset >= MAX_WEEK_OFFSET || isPending}
        aria-label={labels.nextWeek}
      >
        <span>{labels.nextWeek}</span>
        {isPending ? (
          <Loader2 size={16} className="calendar-spinner" />
        ) : (
          <ChevronRight size={16} />
        )}
      </button>
    </div>
  )
}
