// @vitest-environment node
import { describe, expect, it } from "vitest"

import {
  buildDefaultDescription,
  buildDefaultTitle,
  coordinatesFromMapsUrl,
  fitTitle,
  nameVariants,
  parseHungarianAddress,
  shortBrand,
  TITLE_MAX_LENGTH,
} from "@/utilities/localSeo"

const RENDELO = "Med.Vet. Állatorvosi Rendelő"
const KLINIKA = "Med.Vet. Állatklinika"

describe("buildDefaultTitle", () => {
  it("homepage: vet + district, shortening the name to fit 60 characters", () => {
    const title = buildDefaultTitle({ kind: "home", companyName: RENDELO, locale: "hu" })
    expect(title).toBe("Állatorvos Budapest XIII. kerület | Med.Vet. Rendelő")
    expect(title.length).toBeGreaterThanOrEqual(50)
    expect(title.length).toBeLessThanOrEqual(TITLE_MAX_LENGTH)
  })

  it("homepage keeps the full name when it fits", () => {
    expect(buildDefaultTitle({ kind: "home", companyName: KLINIKA, locale: "hu" })).toBe(
      "Állatorvos Budapest XIII. kerület | Med.Vet. Állatklinika",
    )
  })

  it("homepage in English", () => {
    expect(buildDefaultTitle({ kind: "home", companyName: KLINIKA, locale: "en" })).toBe(
      "Veterinarian Budapest District XIII | Med.Vet. Állatklinika",
    )
  })

  it("service pages mention the district", () => {
    expect(
      buildDefaultTitle({
        kind: "service",
        title: "Védőoltások",
        companyName: RENDELO,
        locale: "hu",
      }),
    ).toBe("Védőoltások – Budapest XIII. kerület | Med.Vet. Rendelő")
  })

  it("long service names drop the district rather than exceed 60 characters", () => {
    const title = buildDefaultTitle({
      kind: "service",
      title: "Szűrővizsgálatok kutyáknak és macskáknak",
      companyName: RENDELO,
      locale: "hu",
    })
    expect(title).toBe("Szűrővizsgálatok kutyáknak és macskáknak | Med.Vet. Rendelő")
  })

  it("other pages: title + clinic name", () => {
    expect(
      buildDefaultTitle({ kind: "page", title: "Kapcsolat", companyName: RENDELO, locale: "hu" }),
    ).toBe("Kapcsolat | Med.Vet. Állatorvosi Rendelő")
  })

  it("never returns more than 60 characters when any candidate fits", () => {
    for (const kind of ["home", "service", "page"] as const) {
      for (const title of ["Oltás", "Fogászat és szájhigiénia", "Röntgen"]) {
        const t = buildDefaultTitle({ kind, title, companyName: RENDELO, locale: "hu" })
        expect(t.length).toBeLessThanOrEqual(TITLE_MAX_LENGTH)
      }
    }
  })
})

describe("fitTitle / shortBrand", () => {
  it("falls back to the shortest candidate if none fit", () => {
    const long = "x".repeat(70)
    expect(fitTitle([long + "yy", long])).toBe(long)
  })

  it("uses the first word as the short brand", () => {
    expect(shortBrand(RENDELO)).toBe("Med.Vet.")
  })

  it("tries the full name, then first + last word, then the brand", () => {
    expect(nameVariants(RENDELO)).toEqual([RENDELO, "Med.Vet. Rendelő", "Med.Vet."])
    expect(nameVariants(KLINIKA)).toEqual([KLINIKA, "Med.Vet."])
  })
})

describe("buildDefaultDescription", () => {
  it("mentions the district and the neighbourhood", () => {
    const d = buildDefaultDescription(RENDELO, "hu")
    expect(d).toContain("Budapest XIII. kerületében")
    expect(d).toContain("Újlipótváros")
    expect(d.startsWith(RENDELO)).toBe(true)
  })
})

describe("parseHungarianAddress", () => {
  it("splits '1136 Budapest, Tátra utca 25.'", () => {
    expect(parseHungarianAddress("1136 Budapest, Tátra utca 25.")).toEqual({
      postalCode: "1136",
      addressLocality: "Budapest",
      streetAddress: "Tátra utca 25.",
    })
  })

  it("splits the Google format 'Budapest, Tátra u.25., 1136'", () => {
    expect(parseHungarianAddress("Budapest, Tátra u.25., 1136")).toEqual({
      postalCode: "1136",
      addressLocality: "Budapest",
      streetAddress: "Tátra u.25.",
    })
  })

  it("keeps anything else as the street address", () => {
    expect(parseHungarianAddress("Tátra utca 25.")).toEqual({ streetAddress: "Tátra utca 25." })
    expect(parseHungarianAddress(null)).toEqual({ streetAddress: "" })
  })
})

describe("coordinatesFromMapsUrl", () => {
  it("reads @lat,lng links", () => {
    expect(
      coordinatesFromMapsUrl("https://www.google.com/maps/place/X/@47.5170123,19.0530456,17z"),
    ).toEqual({ latitude: 47.5170123, longitude: 19.0530456 })
  })

  it("reads ?q=lat,lng links", () => {
    expect(coordinatesFromMapsUrl("https://maps.google.com/?q=47.517,19.053")).toEqual({
      latitude: 47.517,
      longitude: 19.053,
    })
  })

  it("returns undefined for short links without coordinates", () => {
    expect(coordinatesFromMapsUrl("https://maps.app.goo.gl/abc123")).toBeUndefined()
    expect(coordinatesFromMapsUrl(undefined)).toBeUndefined()
  })
})
