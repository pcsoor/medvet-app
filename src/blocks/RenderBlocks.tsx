import { Fragment } from "react"

import CalendarBlock from "@/components/blocks/CalendarBlock/Component"
import { ListBlock } from "@/components/blocks/ListBlock"
import { MediaBlock } from "@/blocks/MediaBlock/Component"

import type { Page } from "@/payload-types"

const blockComponents = {
  calendar: CalendarBlock,
  list: ListBlock,
  mediaBlock: MediaBlock,
}

interface RenderBlocksProps {
  blocks: Page["layout"][0][]
  searchParams?: {
    week?: string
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
            const Block = blockComponents[blockType]

            if (Block) {
              // Pass weekOffset to calendar blocks
              const extraProps =
                blockType === "calendar"
                  ? { weekOffset: parseInt(searchParams?.week || "0", 10) }
                  : {}

              return (
                <div key={index}>
                  {/* @ts-expect-error there may be some mismatch between the expected types here */}
                  <Block {...block} {...extraProps} blockIndex={index} disableInnerContainer />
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
