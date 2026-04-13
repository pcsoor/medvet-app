import { Suspense } from "react"

import type { Page } from "@/payload-types"

import { AccordionBlockComponent } from "@/payload/blocks/AccordionBlock/Component"
import { CalendarBlock } from "@/payload/blocks/CalendarBlock/Component"
import { ContactSectionBlock } from "@/payload/blocks/ContactBlock/Component"
import { ContentBlock } from "@/payload/blocks/ContentBlock/Component"
import { ImageTextBlock } from "@/payload/blocks/ImageTextBlock/Component"
import { ListBlock } from "@/payload/blocks/ListBlock/Component"
import { MediaBlock } from "@/payload/blocks/MediaBlock/Component"
import { PriceListBlock } from "@/payload/blocks/PriceListBlock/Component"
import { ReviewsBlock } from "@/payload/blocks/ReviewsBlock/Component"

const blockComponents = {
  accordion: AccordionBlockComponent,
  calendar: CalendarBlock,
  contactSection: ContactSectionBlock,
  content: ContentBlock,
  imageText: ImageTextBlock,
  list: ListBlock,
  mediaBlock: MediaBlock,
  priceList: PriceListBlock,
  reviews: ReviewsBlock,
}

interface RenderBlocksProps {
  blocks: NonNullable<Page["layout"]>
  searchParams?: {
    week?: string
    day?: string
  }
}

export function RenderBlocks({ blocks, searchParams }: RenderBlocksProps) {
  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    return (
      <div className="blocks-layout">
        {blocks.map((block, index) => {
          const { blockType } = block

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType] as React.ElementType

            if (Block) {
              const extraProps =
                blockType === "calendar"
                  ? {
                      weekOffset: Math.max(
                        -4,
                        Math.min(4, parseInt(searchParams?.week || "0", 10) || 0),
                      ),
                      scrollToDate: searchParams?.day || null,
                    }
                  : {}

              return (
                <Suspense
                  key={index}
                  fallback={
                    <div className="loading-spinner">
                      <div className="loading-spinner__icon" />
                    </div>
                  }
                >
                  <Block {...block} {...extraProps} disableInnerContainer />
                </Suspense>
              )
            }
          }
          return null
        })}
      </div>
    )
  }

  return null
}
