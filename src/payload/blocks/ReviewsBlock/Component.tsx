import { getPayload } from "payload"

import { ReviewsCarousel } from "@/components/features/reviews/ReviewsCarousel"
import configPromise from "@payload-config"

import type { Page, Review } from "@/payload-types"

type ReviewsBlockProps = Extract<NonNullable<Page["layout"]>[number], { blockType: "reviews" }>

function HighlightedHeading({
  text,
  highlightedWord,
}: {
  text: string
  highlightedWord?: string | null
}) {
  if (!highlightedWord) return <>{text}</>

  const index = text.toLowerCase().indexOf(highlightedWord.toLowerCase())
  if (index === -1) return <>{text}</>

  const before = text.slice(0, index)
  const match = text.slice(index, index + highlightedWord.length)
  const after = text.slice(index + highlightedWord.length)

  return (
    <>
      {before}
      <span className="reviews__heading-highlight">{match}</span>
      {after}
    </>
  )
}

export const ReviewsBlock = async ({ heading, highlightedWord }: ReviewsBlockProps) => {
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
        {heading && (
          <div className="reviews__header">
            <h2 className="reviews__heading">
              <HighlightedHeading text={heading} highlightedWord={highlightedWord} />
            </h2>
          </div>
        )}
      </div>

      <ReviewsCarousel reviews={docs as Review[]} />
    </section>
  )
}
