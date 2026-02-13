import type { JSXConvertersFunction } from "@payloadcms/richtext-lexical/react"
import { LinkJSXConverter } from "@payloadcms/richtext-lexical/react"

import type { SerializedLinkNode } from "@payloadcms/richtext-lexical"

/**
 * Custom JSX converters for Payload's Lexical RichText component.
 *
 * Resolves internal document links (e.g. pages) to proper frontend URLs
 * using the same slug → path convention as the rest of the site.
 */
export const richTextConverters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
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
