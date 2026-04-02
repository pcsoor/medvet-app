"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { ReviewCard } from "./ReviewCard"

import type { Review } from "@/payload-types"

interface ReviewsCarouselProps {
  reviews: Review[]
}

export function ReviewsCarousel({ reviews }: ReviewsCarouselProps) {
  const count = reviews.length
  // Render 3 copies for infinite illusion; start in the middle set
  const slides = [...reviews, ...reviews, ...reviews]
  const middleStart = count
  const initialIndex = middleStart + 1

  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const activeIndexRef = useRef(initialIndex)
  const trackRef = useRef<HTMLDivElement>(null)
  const isScrolling = useRef(false)
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const userInteractedRef = useRef(false)
  const isHoveredRef = useRef(false)

  const jumpToIndex = useCallback((index: number) => {
    const track = trackRef.current
    if (!track) return
    const cards = Array.from(track.children) as HTMLElement[]
    const card = cards[index]
    if (!card) return

    const trackRect = track.getBoundingClientRect()
    const cardRect = card.getBoundingClientRect()
    const scrollLeft =
      track.scrollLeft + cardRect.left - trackRect.left - (trackRect.width - cardRect.width) / 2

    track.scrollTo({ left: scrollLeft, behavior: "instant" })
    activeIndexRef.current = index
    setActiveIndex(index)
  }, [])

  const recenter = useCallback(
    (currentIndex: number) => {
      if (currentIndex < count) {
        jumpToIndex(currentIndex + count)
      } else if (currentIndex >= count * 2) {
        jumpToIndex(currentIndex - count)
      }
    },
    [count, jumpToIndex],
  )

  const scrollToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current
      if (!track) return
      const cards = Array.from(track.children) as HTMLElement[]
      const card = cards[index]
      if (!card) return

      isScrolling.current = true
      const trackRect = track.getBoundingClientRect()
      const cardRect = card.getBoundingClientRect()
      const scrollLeft =
        track.scrollLeft + cardRect.left - trackRect.left - (trackRect.width - cardRect.width) / 2

      track.scrollTo({ left: scrollLeft, behavior: "smooth" })
      activeIndexRef.current = index
      setActiveIndex(index)

      setTimeout(() => {
        isScrolling.current = false
        recenter(index)
      }, 500)
    },
    [recenter],
  )

  // Pause auto-scroll on user interaction, resume after 7s
  const pauseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pauseAutoPlay = useCallback(() => {
    userInteractedRef.current = true
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current)
    pauseTimeoutRef.current = setTimeout(() => {
      userInteractedRef.current = false
    }, 7000)
  }, [])

  // Detect which card is closest to center on scroll
  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    let ticking = false
    const onPointerDown = () => pauseAutoPlay()
    track.addEventListener("pointerdown", onPointerDown)

    const onScroll = () => {
      if (isScrolling.current || ticking) return
      ticking = true
      requestAnimationFrame(() => {
        ticking = false
        if (isScrolling.current) return

        const trackRect = track.getBoundingClientRect()
        const center = trackRect.left + trackRect.width / 2
        const cards = Array.from(track.children) as HTMLElement[]

        let closestIndex = 0
        let closestDist = Infinity
        cards.forEach((card, i) => {
          const cardRect = card.getBoundingClientRect()
          const cardCenter = cardRect.left + cardRect.width / 2
          const dist = Math.abs(center - cardCenter)
          if (dist < closestDist) {
            closestDist = dist
            closestIndex = i
          }
        })

        activeIndexRef.current = closestIndex
        setActiveIndex(closestIndex)
      })
    }

    track.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      track.removeEventListener("scroll", onScroll)
      track.removeEventListener("pointerdown", onPointerDown)
    }
  }, [pauseAutoPlay])

  // Recenter after manual scroll ends (user drag)
  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    let scrollTimer: ReturnType<typeof setTimeout>
    const onScrollEnd = () => {
      clearTimeout(scrollTimer)
      scrollTimer = setTimeout(() => {
        if (!isScrolling.current) {
          recenter(activeIndexRef.current)
        }
      }, 150)
    }

    track.addEventListener("scroll", onScrollEnd, { passive: true })
    return () => {
      track.removeEventListener("scroll", onScrollEnd)
      clearTimeout(scrollTimer)
    }
  }, [recenter])

  // Auto-scroll
  useEffect(() => {
    if (count <= 1) return

    const tick = () => {
      if (userInteractedRef.current || isHoveredRef.current) return
      const next = activeIndexRef.current + 1
      scrollToIndex(next)
    }

    autoPlayRef.current = setInterval(tick, 6000)
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current)
    }
  }, [count, scrollToIndex])

  // Initial scroll to center
  useEffect(() => {
    requestAnimationFrame(() => {
      jumpToIndex(initialIndex)
    })
  }, [initialIndex, jumpToIndex])

  const realIndex = ((activeIndex % count) + count) % count

  return (
    <div
      className="reviews-carousel"
      onMouseEnter={() => {
        isHoveredRef.current = true
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false
      }}
    >
      <div className="reviews-carousel__track" ref={trackRef}>
        {slides.map((review, index) => (
          <div
            key={`${review.id}-${index}`}
            className={`reviews-carousel__slide ${index === activeIndex ? "reviews-carousel__slide--active" : ""}`}
            onClick={() => {
              pauseAutoPlay()
              scrollToIndex(index)
            }}
          >
            <ReviewCard {...review} />
          </div>
        ))}
      </div>

      <div className="reviews-carousel__controls">
        <div className="reviews-carousel__dots">
          {reviews.map((_, index) => (
            <button
              key={index}
              className={`reviews-carousel__dot ${index === realIndex ? "reviews-carousel__dot--active" : ""}`}
              onClick={() => {
                pauseAutoPlay()
                scrollToIndex(middleStart + index)
              }}
              aria-label={`Go to review ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
