import { LinkJSXConverter } from "@payloadcms/richtext-lexical/react"

import type { SerializedAutoLinkNode, SerializedLinkNode } from "@payloadcms/richtext-lexical"
import type { JSXConvertersFunction } from "@payloadcms/richtext-lexical/react"

function isEmptyParagraph(node: { children?: Array<Record<string, unknown>> }): boolean {
  if (!node.children || node.children.length === 0) return true
  return node.children.every((child) => {
    if (child.type === "link" || child.type === "autolink") return false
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
  autolink: ({ node, nodesToJSX }) => {
    const url = (node as SerializedAutoLinkNode).fields?.url ?? "#"
    return (
      <a href={url} target="_blank" rel="noopener noreferrer">
        {nodesToJSX({ nodes: node.children })}
      </a>
    )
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

      return "#"
    },
  }),
})
