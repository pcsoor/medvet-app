import { describe, expect, it } from "vitest"

import type { BusinessHour, Contact, Doctor, Media, Post, Review, Service } from "@/payload-types"

import {
  absoluteUrl,
  buildBlogPostingLd,
  buildFaqPageLd,
  buildMedicalProcedureLd,
  buildPhysicianLd,
  buildVeterinaryCareLd,
  lexicalToPlainText,
  localizedPath,
  mediaUrl,
} from "@/utilities/structuredData"

const SITE = "https://example.com"

const makeRichText = (text: string) => ({
  root: {
    type: "root",
    direction: "ltr" as const,
    format: "" as const,
    indent: 0,
    version: 1,
    children: [
      {
        type: "paragraph",
        version: 1,
        children: [{ type: "text", text, version: 1 }],
      },
    ],
  },
})

const makeMedia = (overrides: Partial<Media> = {}): Media =>
  ({
    id: "media-1",
    url: "/uploads/photo.jpg",
    alt: "alt",
    updatedAt: "2025-01-01T00:00:00Z",
    createdAt: "2025-01-01T00:00:00Z",
    ...overrides,
  }) as Media

const makeContact = (): Contact =>
  ({
    id: "contact-1",
    companyName: "Med.Vet. Klinika",
    phoneNumber: "+36 1 234 5678",
    email: "info@medvet.test",
    address: "Budapest, Példa u. 1.",
    googleMapsUrl: "https://maps.example.com/abc",
  }) as Contact

const makeBusinessHours = (): BusinessHour =>
  ({
    id: "bh-1",
    days: [
      {
        day: "Monday",
        closed: false,
        slots: [
          { openingTime: "09:00", closingTime: "12:00" },
          { openingTime: "1300", closingTime: "1700" },
        ],
      },
      { day: "Tuesday", closed: true, slots: [] },
      {
        day: "Wednesday",
        closed: false,
        slots: [{ openingTime: "bad", closingTime: "17:00" }],
      },
      {
        day: "Sunday",
        closed: false,
        slots: [{ openingTime: "10:00", closingTime: "14:00" }],
      },
    ],
  }) as BusinessHour

const makeReviews = (): Review[] =>
  [
    {
      id: "r1",
      authorName: "Anna",
      rating: 5,
      isVisible: true,
      text: "Kiváló",
    },
    {
      id: "r2",
      authorName: "Béla",
      rating: 4,
      isVisible: true,
      text: "Jó",
    },
    {
      id: "r3",
      authorName: "Hidden",
      rating: 1,
      isVisible: false,
      text: "Nem látható",
    },
    {
      id: "r4",
      authorName: "NoText",
      rating: 5,
      isVisible: true,
    },
  ] as Review[]

describe("localizedPath", () => {
  it("strips prefix for default locale", () => {
    expect(localizedPath("hu", "hu", "/orvosaink/foo")).toBe("/orvosaink/foo")
    expect(localizedPath("hu", "hu", "/")).toBe("/")
  })

  it("prefixes non-default locale", () => {
    expect(localizedPath("en", "hu", "/doctors/foo")).toBe("/en/doctors/foo")
    expect(localizedPath("en", "hu", "/")).toBe("/en")
  })

  it("normalizes leading slash", () => {
    expect(localizedPath("hu", "hu", "orvosaink")).toBe("/orvosaink")
  })
})

describe("absoluteUrl", () => {
  it("joins site with path", () => {
    expect(absoluteUrl("https://x.io", "/a")).toBe("https://x.io/a")
  })

  it("trims trailing slash on site", () => {
    expect(absoluteUrl("https://x.io/", "/a")).toBe("https://x.io/a")
  })

  it("adds leading slash to path", () => {
    expect(absoluteUrl("https://x.io", "a")).toBe("https://x.io/a")
  })
})

describe("mediaUrl", () => {
  it("returns absolute URL for relative media url", () => {
    expect(mediaUrl(SITE, makeMedia({ url: "/u/p.jpg" }))).toBe(`${SITE}/u/p.jpg`)
  })

  it("preserves already-absolute URLs", () => {
    expect(mediaUrl(SITE, makeMedia({ url: "https://cdn.io/p.jpg" }))).toBe("https://cdn.io/p.jpg")
  })

  it("returns undefined for string id, null, or media without url", () => {
    expect(mediaUrl(SITE, "id-only")).toBeUndefined()
    expect(mediaUrl(SITE, null)).toBeUndefined()
    expect(mediaUrl(SITE, makeMedia({ url: undefined }))).toBeUndefined()
  })
})

describe("lexicalToPlainText", () => {
  it("extracts plain text from a paragraph", () => {
    expect(lexicalToPlainText(makeRichText("Hello world"))).toBe("Hello world")
  })

  it("returns empty string for falsy or invalid input", () => {
    expect(lexicalToPlainText(null)).toBe("")
    expect(lexicalToPlainText({})).toBe("")
    expect(lexicalToPlainText({ root: null })).toBe("")
  })

  it("respects maxLen", () => {
    const long = "a".repeat(50)
    expect(lexicalToPlainText(makeRichText(long), 10)).toHaveLength(10)
  })

  it("joins children across nested nodes", () => {
    const data = {
      root: {
        type: "root",
        children: [
          {
            type: "paragraph",
            children: [
              { type: "text", text: "Foo " },
              { type: "text", text: "bar" },
            ],
          },
          {
            type: "paragraph",
            children: [{ type: "text", text: "baz" }],
          },
        ],
      },
    }
    expect(lexicalToPlainText(data)).toBe("Foo bar\nbaz")
  })
})

describe("buildVeterinaryCareLd", () => {
  it("emits a VeterinaryCare with address, opening hours, and aggregateRating", () => {
    const ld = buildVeterinaryCareLd({
      contact: makeContact(),
      businessHours: makeBusinessHours(),
      reviews: makeReviews(),
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
    })

    expect(ld["@type"]).toBe("VeterinaryCare")
    expect(ld["@context"]).toBe("https://schema.org")
    expect(ld.url).toBe(`${SITE}/`)
    expect(ld.telephone).toBe("+36 1 234 5678")
    expect(ld.email).toBe("info@medvet.test")
    expect((ld.address as Record<string, string>).streetAddress).toBe("Budapest, Példa u. 1.")
    expect((ld.address as Record<string, string>).addressCountry).toBe("HU")
    expect(ld.hasMap).toBe("https://maps.example.com/abc")

    const hours = ld.openingHoursSpecification as Array<Record<string, string>>
    expect(hours).toHaveLength(3)
    expect(hours[0]).toMatchObject({
      dayOfWeek: "https://schema.org/Monday",
      opens: "09:00",
      closes: "12:00",
    })
    expect(hours[1]).toMatchObject({
      dayOfWeek: "https://schema.org/Monday",
      opens: "13:00",
      closes: "17:00",
    })
    expect(hours[2].dayOfWeek).toBe("https://schema.org/Sunday")

    const rating = ld.aggregateRating as Record<string, number>
    expect(rating.reviewCount).toBe(3)
    expect(rating.ratingValue).toBeCloseTo((5 + 4 + 5) / 3, 1)
    expect(rating.bestRating).toBe(5)

    const review = ld.review as Array<Record<string, unknown>>
    expect(review).toHaveLength(2)
    expect((review[0].author as Record<string, string>).name).toBe("Anna")
  })

  it("adds local SEO details: split address, geo, district, sameAs, founding year", () => {
    const ld = buildVeterinaryCareLd({
      contact: {
        ...makeContact(),
        address: "1136 Budapest, Tátra utca 25.",
        googleMapsUrl: "https://www.google.com/maps/place/X/@47.517,19.053,17z",
        profileLinks: [
          { id: "1", url: "https://maps.app.goo.gl/abc" },
          { id: "2", url: "https://www.facebook.com/medvet" },
        ],
        foundingYear: 1997,
      } as Contact,
      businessHours: null,
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
      // Same Facebook link from the Top Bar is listed once; junk is ignored.
      extraSameAs: ["https://www.facebook.com/medvet", "not a url", undefined],
    })

    expect(ld.address).toMatchObject({
      postalCode: "1136",
      addressLocality: "Budapest",
      streetAddress: "Tátra utca 25.",
      addressCountry: "HU",
    })
    expect(ld.geo).toEqual({ "@type": "GeoCoordinates", latitude: 47.517, longitude: 19.053 })
    expect(ld.areaServed).toEqual([
      { "@type": "AdministrativeArea", name: "Budapest XIII. kerülete" },
      { "@type": "City", name: "Budapest" },
    ])
    expect(ld.sameAs).toEqual(["https://maps.app.goo.gl/abc", "https://www.facebook.com/medvet"])
    expect(ld.foundingDate).toBe("1997")
  })

  it("prefers coordinates entered in the admin over the Maps link", () => {
    const ld = buildVeterinaryCareLd({
      contact: {
        ...makeContact(),
        googleMapsUrl: "https://www.google.com/maps/@1.5,2.5,17z",
        latitude: 47.5171,
        longitude: 19.0532,
      } as Contact,
      businessHours: null,
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
    })
    expect(ld.geo).toEqual({ "@type": "GeoCoordinates", latitude: 47.5171, longitude: 19.0532 })
  })

  it("omits geo, sameAs and foundingDate when unknown", () => {
    const ld = buildVeterinaryCareLd({
      contact: makeContact(),
      businessHours: null,
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
    })
    expect(ld).not.toHaveProperty("geo")
    expect(ld).not.toHaveProperty("sameAs")
    expect(ld).not.toHaveProperty("foundingDate")
  })

  it("uses the en locale prefix in the home URL", () => {
    const ld = buildVeterinaryCareLd({
      contact: makeContact(),
      businessHours: null,
      locale: "en",
      defaultLocale: "hu",
      siteUrl: SITE,
    })
    expect(ld.url).toBe(`${SITE}/en`)
    expect(ld.inLanguage).toBe("en")
  })

  it("omits aggregateRating and reviews when none are visible", () => {
    const ld = buildVeterinaryCareLd({
      contact: makeContact(),
      businessHours: null,
      reviews: [],
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
    })
    expect(ld.aggregateRating).toBeUndefined()
    expect(ld.review).toBeUndefined()
  })

  it("strips empty opening hours array", () => {
    const ld = buildVeterinaryCareLd({
      contact: makeContact(),
      businessHours: { id: "x", days: [] } as unknown as BusinessHour,
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
    })
    expect(ld.openingHoursSpecification).toBeUndefined()
  })
})

describe("buildPhysicianLd", () => {
  const doctor: Doctor = {
    id: "doc-1",
    slug: "dr-teszt",
    fullName: "Dr. Teszt Elek",
    position: "vezető állatorvos",
    photo: makeMedia({ url: "/u/d.jpg" }),
    introductionSection: {
      sectionLabel: "Bemutatkozás",
      introductionText: makeRichText("Több mint 20 éve gyógyít."),
    },
    qualificationsSection: {
      sectionLabel: "Szakmai irányultság",
      qualifications: [
        { qualification: "Sebészet", id: "q1" },
        { qualification: "Belgyógyászat", id: "q2" },
      ],
    },
    updatedAt: "2025-01-01T00:00:00Z",
    createdAt: "2025-01-01T00:00:00Z",
  } as Doctor

  it("uses the Hungarian slug path on hu", () => {
    const ld = buildPhysicianLd({
      doctor,
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
      orgName: "Med.Vet.",
    })
    expect(ld.url).toBe(`${SITE}/orvosaink/dr-teszt`)
    expect(ld["@type"]).toBe("Physician")
    expect(ld.name).toBe("Dr. Teszt Elek")
    expect(ld.jobTitle).toBe("vezető állatorvos")
    expect(ld.image).toBe(`${SITE}/u/d.jpg`)
    expect(ld.knowsAbout).toEqual(["Sebészet", "Belgyógyászat"])
    expect(ld.description).toContain("20 éve")
    expect((ld.worksFor as Record<string, string>).name).toBe("Med.Vet.")
  })

  it("uses the English slug path on en with locale prefix", () => {
    const ld = buildPhysicianLd({
      doctor,
      locale: "en",
      defaultLocale: "hu",
      siteUrl: SITE,
      orgName: "Med.Vet.",
    })
    expect(ld.url).toBe(`${SITE}/en/doctors/dr-teszt`)
  })

  it("omits knowsAbout when no qualifications are present", () => {
    const ld = buildPhysicianLd({
      doctor: { ...doctor, qualificationsSection: { sectionLabel: "x", qualifications: [] } },
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
      orgName: "Med.Vet.",
    })
    expect(ld.knowsAbout).toBeUndefined()
  })
})

describe("buildMedicalProcedureLd", () => {
  const baseService: Service = {
    id: "s1",
    slug: "fogaszat",
    title: "Fogászat",
    shortDescription: "Rövid",
    icon: makeMedia({ url: "/u/icon.png" }),
    descriptionSection: {
      sectionLabel: "Áttekintés",
      longDescription: makeRichText("Hosszabb leírás"),
    },
    hero: { type: "none" },
    processSection: { sectionLabel: "Folyamat" },
    faqSection: { sectionLabel: "GYIK" },
    updatedAt: "2025-01-01T00:00:00Z",
    createdAt: "2025-01-01T00:00:00Z",
  } as Service

  it("prefers shortDescription over longDescription", () => {
    const ld = buildMedicalProcedureLd({
      service: baseService,
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
      orgName: "Med.Vet.",
    })
    expect(ld.description).toBe("Rövid")
    expect(ld["@type"]).toBe("MedicalProcedure")
    expect(ld.url).toBe(`${SITE}/szolgaltatasok/fogaszat`)
    expect(ld.image).toBe(`${SITE}/u/icon.png`)
  })

  it("falls back to longDescription when shortDescription missing", () => {
    const ld = buildMedicalProcedureLd({
      service: { ...baseService, shortDescription: "" },
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
      orgName: "Med.Vet.",
    })
    expect(ld.description).toBe("Hosszabb leírás")
  })

  it("uses the localized en path", () => {
    const ld = buildMedicalProcedureLd({
      service: baseService,
      locale: "en",
      defaultLocale: "hu",
      siteUrl: SITE,
      orgName: "Med.Vet.",
    })
    expect(ld.url).toBe(`${SITE}/en/services/fogaszat`)
  })
})

describe("buildFaqPageLd", () => {
  it("returns a FAQPage with valid Q&A entries", () => {
    const ld = buildFaqPageLd({
      questions: [
        { id: "q1", question: "Mennyi?", answer: makeRichText("Sok") },
        { id: "q2", question: "Hol?", answer: makeRichText("Itt") },
      ],
    })

    expect(ld).not.toBeNull()
    expect(ld!["@type"]).toBe("FAQPage")
    const items = ld!.mainEntity as Array<Record<string, unknown>>
    expect(items).toHaveLength(2)
    expect(items[0]).toMatchObject({
      "@type": "Question",
      name: "Mennyi?",
      acceptedAnswer: { "@type": "Answer", text: "Sok" },
    })
  })

  it("filters out entries with empty answer or missing question", () => {
    const ld = buildFaqPageLd({
      questions: [
        { id: "q1", question: "Van?", answer: makeRichText("Igen") },
        { id: "q2", question: "Üres?", answer: makeRichText("") },
        { id: "q3", question: "", answer: makeRichText("válasz") },
      ],
    })
    expect(ld!.mainEntity as unknown[]).toHaveLength(1)
  })

  it("returns null when no valid items remain", () => {
    expect(
      buildFaqPageLd({
        questions: [{ id: "q1", question: "Üres", answer: makeRichText("") }],
      }),
    ).toBeNull()
  })
})

describe("buildBlogPostingLd", () => {
  const post: Post = {
    id: "p1",
    slug: "hir",
    title: "Hír",
    excerpt: "Kivonat",
    publishedAt: "2025-05-01T10:00:00Z",
    thumbnail: makeMedia({ url: "/u/t.jpg" }),
    hero: { type: "none" },
    content: makeRichText("X"),
    updatedAt: "2025-05-02T10:00:00Z",
    createdAt: "2025-05-01T10:00:00Z",
  } as Post

  it("emits a BlogPosting with publisher and dates", () => {
    const ld = buildBlogPostingLd({
      post,
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
      orgName: "Med.Vet.",
      logoUrl: `${SITE}/logo.png`,
    })
    expect(ld["@type"]).toBe("BlogPosting")
    expect(ld.headline).toBe("Hír")
    expect(ld.description).toBe("Kivonat")
    expect(ld.image).toBe(`${SITE}/u/t.jpg`)
    expect(ld.datePublished).toBe("2025-05-01T10:00:00Z")
    expect(ld.dateModified).toBe("2025-05-02T10:00:00Z")
    expect(ld.mainEntityOfPage).toBe(`${SITE}/aktualitasok/hir`)
    const publisher = ld.publisher as Record<string, unknown>
    expect(publisher.name).toBe("Med.Vet.")
    expect((publisher.logo as Record<string, string>).url).toBe(`${SITE}/logo.png`)
  })

  it("uses /en/news/ path on en", () => {
    const ld = buildBlogPostingLd({
      post,
      locale: "en",
      defaultLocale: "hu",
      siteUrl: SITE,
      orgName: "Med.Vet.",
    })
    expect(ld.mainEntityOfPage).toBe(`${SITE}/en/news/hir`)
  })

  it("falls back to hero image when thumbnail is missing", () => {
    const ld = buildBlogPostingLd({
      post: {
        ...post,
        thumbnail: "no-media-id",
        hero: { type: "highImpact", image: makeMedia({ url: "/u/hero.jpg" }) },
      } as Post,
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
      orgName: "Med.Vet.",
    })
    expect(ld.image).toBe(`${SITE}/u/hero.jpg`)
  })

  it("omits publisher logo when logoUrl not provided", () => {
    const ld = buildBlogPostingLd({
      post,
      locale: "hu",
      defaultLocale: "hu",
      siteUrl: SITE,
      orgName: "Med.Vet.",
    })
    expect((ld.publisher as Record<string, unknown>).logo).toBeUndefined()
  })
})
