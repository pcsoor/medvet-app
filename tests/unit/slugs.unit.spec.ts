// @vitest-environment node
import { describe, expect, it } from "vitest"

import { rememberPreviousSlug } from "@/payload/collections/Posts/rememberPreviousSlug"
import { normalizeSlug, slugifyField, toSlug } from "@/utilities/toSlug"

describe("toSlug", () => {
  it.each([
    ["Toklász", "toklasz"],
    ["Árvíztűrő tükörfúrógép", "arvizturo-tukorfurogep"],
    ["ŐSZI OLTÁSI AKCIÓ!", "oszi-oltasi-akcio"],
    ["Ügyelet ünnepnapokon", "ugyelet-unnepnapokon"],
    ["Szőr, köröm, fül", "szor-korom-ful"],
    ["Kutya & macska: mit egyél?", "kutya-es-macska-mit-egyel"],
    ["Új rendelési idő – 2026", "uj-rendelesi-ido-2026"],
    ["  Dupla   szóköz  ", "dupla-szokoz"],
    ["already-a-slug", "already-a-slug"],
  ])("%s → %s", (input, expected) => {
    expect(toSlug(input)).toBe(expected)
  })

  it("returns an empty string for non-strings", () => {
    expect(toSlug(undefined)).toBe("")
    expect(toSlug(42)).toBe("")
  })
})

describe("slugifyField", () => {
  it("is used for slugs generated from the title", () => {
    expect(slugifyField({ data: {}, req: {} as never, valueToSlugify: "Toklász" })).toBe("toklasz")
  })

  it("returns undefined for an empty title so Payload can ask for one", () => {
    expect(slugifyField({ data: {}, req: {} as never, valueToSlugify: "" })).toBeUndefined()
  })
})

describe("normalizeSlug", () => {
  it("cleans up a slug typed in by hand", () => {
    expect(normalizeSlug({ data: { slug: "Őszi Akció" } }).slug).toBe("oszi-akcio")
  })
})

type Doc = { slug?: string; previousSlugs?: string[] | null }

const run = (operation: "create" | "update", data: Doc, originalDoc?: Doc) =>
  rememberPreviousSlug({
    data,
    originalDoc,
    operation,
    collection: {} as never,
    context: {},
    req: {} as never,
  }) as Doc

describe("rememberPreviousSlug", () => {
  it("records the old slug when it changes", () => {
    expect(run("update", { slug: "toklasz" }, { slug: "toklsz" }).previousSlugs).toEqual(["toklsz"])
  })

  it("keeps earlier slugs and adds the new old one", () => {
    const data = run(
      "update",
      { slug: "c", previousSlugs: ["a"] },
      { slug: "b", previousSlugs: ["a"] },
    )
    expect(data.previousSlugs).toEqual(["a", "b"])
  })

  it("falls back to the saved list when the form doesn't send it", () => {
    expect(run("update", { slug: "c" }, { slug: "b", previousSlugs: ["a"] }).previousSlugs).toEqual(
      ["a", "b"],
    )
  })

  it("never lists the current slug (renaming back A → B → A)", () => {
    const data = run(
      "update",
      { slug: "a", previousSlugs: ["a"] },
      { slug: "b", previousSlugs: ["a"] },
    )
    expect(data.previousSlugs).toEqual(["b"])
  })

  it("changes nothing when the slug stays the same", () => {
    expect(run("update", { slug: "a" }, { slug: "a" }).previousSlugs).toEqual([])
  })

  it("does nothing on create", () => {
    expect(run("create", { slug: "a" }).previousSlugs).toBeUndefined()
  })
})
