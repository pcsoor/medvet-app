"use client"

import { ReviewCard } from "./ReviewCard"

import type { Review } from "@/payload-types"

interface ReviewMarqueeProps {
  reviews: Review[]
}

export function ReviewMarquee({ reviews }: ReviewMarqueeProps) {
  return (
    <div className="marquee-wrapper">
      <div className="marquee-track">
        {reviews.map((review, idx) => (
          <ReviewCard {...review} key={idx} />
        ))}
      </div>

      <div className="marquee-track hide-on-mobile" aria-hidden="true">
        {reviews.map((review, idx) => (
          <ReviewCard {...review} key={idx} />
        ))}
      </div>
    </div>
  )
}
