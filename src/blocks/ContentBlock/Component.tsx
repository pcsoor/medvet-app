import { RichText } from "@payloadcms/richtext-lexical/react"

import type { Page } from "@/payload-types"

type ContentBlockProps = Extract<NonNullable<Page["layout"]>[number], { blockType: "content" }>

export function ContentBlock({ richText }: ContentBlockProps) {
  if (!richText) return null
  return (
    <section className="container">
      <RichText data={richText} />
    </section>
  )
}
