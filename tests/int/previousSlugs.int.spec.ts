// @vitest-environment node
import { getPayload, Payload } from "payload"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { findMovedSlug } from "@/lib/findMovedSlug"
import config from "@/payload.config"

let payload: Payload
const created: (string | number)[] = []

// Runs against a real MongoDB (CI provides an empty one), so it checks that
// the old-URL lookup works on a localized hasMany text field.
describe("previous slugs (old URLs redirect to the new one)", () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  afterAll(async () => {
    for (const id of created) {
      await payload.delete({ collection: "pages", id })
    }
  })

  it("finds a page by an old address entered by hand, only in that language", async () => {
    const page = await payload.create({
      collection: "pages",
      locale: "hu",
      data: {
        title: "Teszt oldal",
        hero: { type: "none" },
        slug: "ci-uj-cim",
        previousSlugs: ["https://medvet.hu/ci-regi-cim/"],
      },
    })
    created.push(page.id)

    expect(page.previousSlugs).toEqual(["ci-regi-cim"])
    expect(await findMovedSlug({ collection: "pages", slug: "ci-regi-cim", locale: "hu" })).toBe(
      "ci-uj-cim",
    )
    expect(
      await findMovedSlug({ collection: "pages", slug: "ci-regi-cim", locale: "en" }),
    ).toBeUndefined()
  })

  it("records the old slug automatically when the slug is renamed", async () => {
    const page = await payload.create({
      collection: "pages",
      locale: "hu",
      data: { title: "Átnevezett oldal", slug: "ci-elso-cim", hero: { type: "none" } },
    })
    created.push(page.id)

    const updated = await payload.update({
      collection: "pages",
      id: page.id,
      locale: "hu",
      data: { slug: "ci-masodik-cim" },
    })

    expect(updated.previousSlugs).toEqual(["ci-elso-cim"])
    expect(await findMovedSlug({ collection: "pages", slug: "ci-elso-cim", locale: "hu" })).toBe(
      "ci-masodik-cim",
    )
  })

  it("returns nothing for an address that never existed", async () => {
    expect(
      await findMovedSlug({ collection: "pages", slug: "ci-sosem-letezett", locale: "hu" }),
    ).toBeUndefined()
  })
})
