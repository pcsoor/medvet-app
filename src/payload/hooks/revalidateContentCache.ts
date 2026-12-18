import { revalidateTag } from "next/cache"

import type { CollectionConfig, GlobalConfig, PayloadRequest } from "payload"

/**
 * Cache tag for Payload content that the site caches between requests:
 * globals (contact, header, opening hours, …) and the doctor list.
 * Globals can embed related documents (e.g. menu links to pages), so any
 * content change clears the whole tag. Edits are rare, reads are constant.
 */
export const CONTENT_CACHE_TAG = "payload-content"

export function revalidateContentCache(req?: Pick<PayloadRequest, "context">): void {
  if (req?.context?.disableRevalidate) return
  try {
    // `{ expire: 0 }` expires the entry immediately, so the next page load
    // shows the change. The "max" profile would serve the old data once more.
    revalidateTag(CONTENT_CACHE_TAG, { expire: 0 })
  } catch {
    // Outside a Next.js server (CLI scripts, migrations, seeding) there is no
    // cache to clear, and revalidateTag throws. Nothing to do then.
  }
}

const clearAfterChange = ({ doc, req }: { doc: unknown; req: PayloadRequest }) => {
  revalidateContentCache(req)
  return doc
}

/** Clears the content cache after a document is saved or deleted. Keeps existing hooks. */
export function withCollectionCacheRevalidation(config: CollectionConfig): CollectionConfig {
  return {
    ...config,
    hooks: {
      ...config.hooks,
      afterChange: [...(config.hooks?.afterChange ?? []), clearAfterChange],
      afterDelete: [...(config.hooks?.afterDelete ?? []), clearAfterChange],
    },
  }
}

/** Clears the content cache after a global is saved. Keeps existing hooks. */
export function withGlobalCacheRevalidation(config: GlobalConfig): GlobalConfig {
  return {
    ...config,
    hooks: {
      ...config.hooks,
      afterChange: [...(config.hooks?.afterChange ?? []), clearAfterChange],
    },
  }
}
