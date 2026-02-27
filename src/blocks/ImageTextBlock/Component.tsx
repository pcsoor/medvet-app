import { RichText } from "@payloadcms/richtext-lexical/react"

import { Media } from "@/components/Media"
import { richTextConverters } from "@/utilities/richTextConverters"

import type { Page } from "@/payload-types"

type ImageTextBlockProps = Extract<
  NonNullable<Page["layout"]>[number],
  { blockType: "imageText" }
> & {
  blockIndex?: number
}

export function ImageTextBlock({
  orientation,
  image,
  richText,
  blockIndex = 0,
}: ImageTextBlockProps) {
  const imageOnLeft = orientation === "imageLeft"
  const isOdd = blockIndex % 2 === 1

  return (
    <section className={`image-text ${isOdd ? "image-text--gray" : ""}`}>
      <div
        className={`image-text__inner container ${imageOnLeft ? "" : "image-text__inner--reversed"}`}
      >
        <div className="image-text__image">
          <Media
            resource={typeof image === "object" ? image : undefined}
            imgClassName="image-text__img"
          />
        </div>
        <div className="image-text__content rich-text">
          <RichText data={richText} converters={richTextConverters} />
        </div>
      </div>
    </section>
  )
}
