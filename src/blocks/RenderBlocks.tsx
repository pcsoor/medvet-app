import { Fragment, Suspense } from "react"

import { CalendarBlock } from "@/blocks/CalendarBlock/Component"
import { ContactSectionBlock } from "@/blocks/ContactSection/Component"
import { ContentBlock } from "@/blocks/ContentBlock/Component"
import { ImageTextBlock } from "@/blocks/ImageTextBlock/Component"
import { ListBlock } from "@/blocks/ListBlock/Component"
import { MediaBlock } from "@/blocks/MediaBlock/Component"
import { PriceListBlock } from "@/blocks/PriceListBlock/Component"

import type { Page } from "@/payload-types"

const blockComponents = {
  calendar: CalendarBlock,
  contactSection: ContactSectionBlock,
  content: ContentBlock,
  imageText: ImageTextBlock,
  list: ListBlock,
  mediaBlock: MediaBlock,
  priceList: PriceListBlock,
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
      <Fragment>
        {blocks.map((block, index) => {
          const { blockType } = block

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType] as React.ElementType

            if (Block) {
              // Pass weekOffset to calendar blocks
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
                <div key={index}>
                  <Suspense
                    fallback={
                      <div className="loading-spinner">
                        <div className="loading-spinner__icon" />
                      </div>
                    }
                  >
                    <Block {...block} {...extraProps} blockIndex={index} disableInnerContainer />
                  </Suspense>
                </div>
              )
            }
          }
          return null
        })}
      </Fragment>
    )
  }

  return null
}
