import configPromise from "@payload-config"
import { Metadata } from "next"
import { draftMode } from "next/headers"
import { notFound } from "next/navigation"
import { getPayload, TypedLocale } from "payload"
import { cache } from "react"

import { PageHeader } from "@/components/layout/PageHeader"
import { RenderBlocks } from "@/components/layout/RenderBlocks"
import { SetAlternateLocales } from "@/contexts/AlternateLocales"
import { assertLocale } from "@/i18n/assertLocale"
import { permanentRedirect } from "@/i18n/routing"
import { findMovedSlug } from "@/lib/findMovedSlug"
import { getDocAlternates } from "@/lib/getDocAlternates"
import { RenderHero } from "@/payload/blocks/HeroBlock/RenderHero"
import { generateMeta } from "@/utilities/generateMeta"

type Args = {
  params: Promise<{
    slug?: string
    locale: TypedLocale
  }>
  searchParams: Promise<{
    week?: string
  }>
}

export default async function Page({ params, searchParams: searchParamsPromise }: Args) {
  const { slug = "home", locale } = await params
  assertLocale(locale)
  const searchParams = await searchParamsPromise
  const decodedSlug = decodeURIComponent(slug)

  const page = await queryPageBySlug({
    slug: decodedSlug,
    locale,
  })

  if (!page) {
    // The slug may have been renamed in the admin: send old links to the new URL.
    const newSlug =
      decodedSlug === "home"
        ? undefined
        : await findMovedSlug({ collection: "pages", slug: decodedSlug, locale })
    if (newSlug) {
      permanentRedirect(
        newSlug === "home"
          ? { href: "/", locale }
          : { href: { pathname: "/[slug]", params: { slug: newSlug } }, locale },
      )
    }
    notFound()
  }

  const { hero, layout, pageHeader } = page

  const alternates =
    decodedSlug === "home"
      ? {}
      : await getDocAlternates({
          collection: "pages",
          id: page.id,
          currentLocale: locale,
          pathname: "/[slug]",
        })

  return (
    <article>
      <SetAlternateLocales alternates={alternates} />
      <RenderHero {...hero} />
      {pageHeader?.enabled && (
        <PageHeader
          heading={pageHeader.heading}
          subheading={pageHeader.subheading}
          centered={pageHeader.centered}
        />
      )}
      <RenderBlocks blocks={layout || []} searchParams={searchParams} />
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = "home", locale } = await params
  assertLocale(locale)
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({
    slug: decodedSlug,
    locale,
  })

  return generateMeta({ doc: page, locale })
}

const queryPageBySlug = cache(async ({ slug, locale }: { slug: string; locale: TypedLocale }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: "pages",
    draft,
    depth: 2,
    limit: 1,
    locale,
    pagination: false,
    overrideAccess: draft,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
