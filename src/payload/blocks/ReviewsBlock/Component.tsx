import configPromise from "@payload-config"
import { getLocale } from "next-intl/server"
import { getPayload, TypedLocale } from "payload"

import type { Page, Review } from "@/payload-types"

import { ReviewsCarousel } from "@/components/features/reviews/ReviewsCarousel"
import { SectionHeading } from "@/components/ui/SectionHeading"

type ReviewsBlockProps = Extract<NonNullable<Page["layout"]>[number], { blockType: "reviews" }>

export const ReviewsBlock = async ({ heading }: ReviewsBlockProps) => {
  const locale = (await getLocale()) as TypedLocale
  const payload = await getPayload({ config: configPromise })

  const { docs } = await payload.find({
    collection: "reviews",
    locale,
    sort: "displayOrder",
    where: {
      or: [{ isVisible: { equals: true } }, { isVisible: { exists: false } }],
    },
  })

  return (
    <section className="reviews" id="reviews">
      <div className="container">{heading && <SectionHeading heading={heading} dark />}</div>

      <ReviewsCarousel reviews={docs as Review[]} />
    </section>
  )
}
