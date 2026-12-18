// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest"

const revalidateTag = vi.fn()
vi.mock("next/cache", () => ({ revalidateTag: (...args: unknown[]) => revalidateTag(...args) }))

import type { CollectionConfig, GlobalConfig } from "payload"

import {
  CONTENT_CACHE_TAG,
  revalidateContentCache,
  withCollectionCacheRevalidation,
  withGlobalCacheRevalidation,
} from "@/payload/hooks/revalidateContentCache"

const req = { context: {} } as never

describe("revalidateContentCache", () => {
  beforeEach(() => {
    revalidateTag.mockReset()
  })

  it("expires the content tag immediately", () => {
    revalidateContentCache(req)
    expect(revalidateTag).toHaveBeenCalledWith(CONTENT_CACHE_TAG, { expire: 0 })
  })

  it("can be skipped with context.disableRevalidate (bulk scripts)", () => {
    revalidateContentCache({ context: { disableRevalidate: true } } as never)
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  it("doesn't throw outside a Next.js server", () => {
    revalidateTag.mockImplementation(() => {
      throw new Error("Invariant: static generation store missing")
    })
    let threw = false
    try {
      revalidateContentCache(req)
    } catch {
      threw = true
    }
    expect(threw).toBe(false)
    expect(revalidateTag).toHaveBeenCalledTimes(1)
  })
})

describe("withCollectionCacheRevalidation", () => {
  beforeEach(() => {
    revalidateTag.mockReset()
  })

  it("keeps existing hooks and clears the cache after save and delete", async () => {
    const existing = vi.fn(({ doc }) => doc)
    const config = withCollectionCacheRevalidation({
      slug: "services",
      fields: [],
      hooks: { afterChange: [existing], beforeChange: [vi.fn()] },
    } as unknown as CollectionConfig)

    expect(config.hooks?.beforeChange).toHaveLength(1)
    expect(config.hooks?.afterChange).toHaveLength(2)
    expect(config.hooks?.afterChange?.[0]).toBe(existing)

    const doc = { id: "1" }
    const result = await config.hooks!.afterChange![1]({ doc, req } as never)
    expect(result).toBe(doc)
    await config.hooks!.afterDelete![0]({ doc, req } as never)
    expect(revalidateTag).toHaveBeenCalledTimes(2)
  })
})

describe("withGlobalCacheRevalidation", () => {
  beforeEach(() => {
    revalidateTag.mockReset()
  })

  it("clears the cache after a global is saved", async () => {
    const config = withGlobalCacheRevalidation({
      slug: "contact",
      fields: [],
    } as unknown as GlobalConfig)
    const doc = { companyName: "x" }
    expect(await config.hooks!.afterChange![0]({ doc, req } as never)).toBe(doc)
    expect(revalidateTag).toHaveBeenCalledWith(CONTENT_CACHE_TAG, { expire: 0 })
  })
})
