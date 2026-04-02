"use client"

import { Splide, SplideSlide } from "@splidejs/react-splide"

import { ReviewCard } from "./ReviewCard"

import type { Review } from "@/payload-types"

interface ReviewsCarouselProps {
  reviews: Review[]
}

export function ReviewsCarousel({ reviews }: ReviewsCarouselProps) {
  return (
    <div className="reviews-carousel-container">
      <div className="reviews-carousel">
        <Splide
          options={{
            type: "loop",
            perPage: 3,
            perMove: 1,
            gap: "1.5rem",
            pagination: true,
            arrows: false,
            autoplay: true,
            interval: 5000,
            pauseOnHover: false,
            resetProgress: false,
            focus: "center",
            trimSpace: false,
            breakpoints: {
              1024: {
                perPage: 2,
              },
              768: {
                perPage: 1,
              },
            },
          }}
          aria-label="Reviews Carousel"
        >
          {reviews.map((review) => (
            <SplideSlide key={review.id}>
              <ReviewCard {...review} />
            </SplideSlide>
          ))}
        </Splide>
      </div>
    </div>
  )
}
