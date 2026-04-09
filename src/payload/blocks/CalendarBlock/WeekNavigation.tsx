"use client"

import { CalendarCheck, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState, useTransition } from "react"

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
  const [isPending, startTransition] = useTransition()
  const [optimisticOffset, setOptimisticOffset] = useState(currentOffset)

  useEffect(() => {
    if (!isPending) {
      setOptimisticOffset(currentOffset)
    }
  }, [currentOffset, isPending])

  const navigateToWeek = useCallback(
    (offset: number, options?: { scrollToDay?: string }) => {
      const clamped = Math.max(MIN_WEEK_OFFSET, Math.min(MAX_WEEK_OFFSET, offset))

      setOptimisticOffset(clamped)

      const params = new URLSearchParams()
      if (clamped !== 0) {
        params.set("week", clamped.toString())
      }
      if (options?.scrollToDay) {
        params.set("day", options.scrollToDay)
      }
      const queryString = params.toString()
      const url = queryString
        ? `${window.location.pathname}?${queryString}`
        : window.location.pathname

      // 1. Update the URL immediately so the address bar reflects the target week.
      // 2. router.refresh() inside startTransition re-renders all server components
      //    with the new URL params while keeping the current page visible (no flash,
      //    no scroll-to-top). router.push/replace can't be used here because the
      //    Next.js router cache silently ignores the RSC response when only search
      //    params change on the same route.
      window.history.replaceState(null, "", url)
      startTransition(() => {
        router.refresh()
      })
    },
    [router],
  )

  return (
    <div className="calendar-navigation">
      <button
        className="calendar-nav-button calendar-nav-prev"
        onClick={() => navigateToWeek(optimisticOffset - 1)}
        disabled={optimisticOffset <= MIN_WEEK_OFFSET}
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
            aria-label={labels.todayAriaLabel}
          >
            <CalendarCheck size={13} />
            <span>{labels.today}</span>
          </button>
        )}
      </div>

      <button
        className="calendar-nav-button calendar-nav-next"
        onClick={() => navigateToWeek(optimisticOffset + 1)}
        disabled={optimisticOffset >= MAX_WEEK_OFFSET}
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
