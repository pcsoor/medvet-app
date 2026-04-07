import { LinkJSXConverter } from "@payloadcms/richtext-lexical/react"

import type { SerializedLinkNode } from "@payloadcms/richtext-lexical"
import type { JSXConvertersFunction } from "@payloadcms/richtext-lexical/react"

/**
 * Custom JSX converters for Payload's Lexical RichText component.
 *
 * Resolves internal document links (e.g. pages) to proper frontend URLs
 * using the same slug → path convention as the rest of the site.
 */
function isEmptyParagraph(node: { children?: Array<Record<string, unknown>> }): boolean {
  if (!node.children || node.children.length === 0) return true
  return node.children.every((child) => {
    const text = child.text
    return typeof text !== "string" || !text.trim()
  })
}

export const richTextConverters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  paragraph: ({ node, nodesToJSX }) => {
    if (isEmptyParagraph(node)) return null
    return <p>{nodesToJSX({ nodes: node.children })}</p>
  },
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }: { linkNode: SerializedLinkNode }) => {
      const { doc } = linkNode.fields
      if (!doc) return "#"

      const value = doc.value
      if (typeof value === "object" && "slug" in value) {
        const slug = value.slug as string
        return slug === "home" ? "/" : `/${slug}`
      }

      // Unpopulated relationship (just an ID) — can't resolve without a fetch
      return "#"
    },
  }),
})
