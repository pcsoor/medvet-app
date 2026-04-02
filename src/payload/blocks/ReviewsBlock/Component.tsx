import { getPayload } from "payload"

import { ReviewsCarousel } from "@/components/features/reviews/ReviewsCarousel"
import { SectionHeading } from "@/components/ui/SectionHeading"
import configPromise from "@payload-config"

import type { Page, Review } from "@/payload-types"

type ReviewsBlockProps = Extract<NonNullable<Page["layout"]>[number], { blockType: "reviews" }>

export const ReviewsBlock = async ({ heading, subHeading }: ReviewsBlockProps) => {
  const payload = await getPayload({ config: configPromise })

  const { docs } = await payload.find({
    collection: "reviews",
    sort: "displayOrder",
    where: {
      or: [{ isVisible: { equals: true } }, { isVisible: { exists: false } }],
    },
  })

  return (
    <section className="reviews" id="reviews">
      <div className="container">
        <div className="reviews__section-heading-wrapper">
          <SectionHeading heading={heading} subheading={subHeading} />
        </div>
      </div>

      <ReviewsCarousel reviews={docs as Review[]} />
    </section>
  )
}
