import { RichText } from "@payloadcms/richtext-lexical/react"

import type { Page } from "@/payload-types"

import { richTextConverters } from "@/utilities/richTextConverters"

type ContentBlockProps = Extract<NonNullable<Page["layout"]>[number], { blockType: "content" }>

export function ContentBlock({ richText }: ContentBlockProps) {
  if (!richText) return null
  return (
    <section className="container rich-text">
      <RichText data={richText} converters={richTextConverters} />
    </section>
  )
}
