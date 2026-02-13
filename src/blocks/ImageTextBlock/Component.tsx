import { RichText } from "@payloadcms/richtext-lexical/react"

import { Media } from "@/components/Media"

import type { Page } from "@/payload-types"
import { richTextConverters } from "@/utilities/richTextConverters"

type ImageTextBlockProps = Extract<NonNullable<Page["layout"]>[number], { blockType: "imageText" }>

export function ImageTextBlock({ orientation, image, richText }: ImageTextBlockProps) {
  const imageOnLeft = orientation === "imageLeft"

  return (
    <section className="image-text">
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
