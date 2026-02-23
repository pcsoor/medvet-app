"use client"

import { CalendarCheck, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useCallback, useTransition } from "react"

const MIN_WEEK_OFFSET = -4
const MAX_WEEK_OFFSET = 4

interface WeekNavigationProps {
  weekRange: string
  isCurrentWeek: boolean
  currentOffset: number
}

export function WeekNavigation({ weekRange, isCurrentWeek, currentOffset }: WeekNavigationProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const navigateToWeek = useCallback(
    (offset: number) => {
      const params = new URLSearchParams(searchParams.toString())
      if (offset === 0) {
        params.delete("week")
      } else {
        params.set("week", offset.toString())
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
        aria-label="Előző hét"
      >
        {isPending ? <Loader2 size={16} className="calendar-spinner" /> : <ChevronLeft size={16} />}
        <span>Előző hét</span>
      </button>

      <div className="calendar-week-center">
        <div className="calendar-week-indicator">
          <span className="calendar-week-range">{weekRange}</span>
          {isCurrentWeek && <span className="calendar-week-current">• Aktuális</span>}
        </div>

        {!isCurrentWeek && (
          <button
            className="calendar-today-button"
            onClick={() => navigateToWeek(0)}
            disabled={isPending}
            aria-label="Ugrás a mai napra"
          >
            <CalendarCheck size={13} />
            <span>Ma</span>
          </button>
        )}
      </div>

      <button
        className="calendar-nav-button calendar-nav-next"
        onClick={() => navigateToWeek(currentOffset + 1)}
        disabled={currentOffset >= MAX_WEEK_OFFSET || isPending}
        aria-label="Következő hét"
      >
        <span>Következő hét</span>
        {isPending ? (
          <Loader2 size={16} className="calendar-spinner" />
        ) : (
          <ChevronRight size={16} />
        )}
      </button>
    </div>
  )
}
