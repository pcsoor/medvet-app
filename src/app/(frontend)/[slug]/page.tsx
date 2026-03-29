import { Metadata } from "next"
import { draftMode } from "next/headers"
import { notFound } from "next/navigation"
import { getPayload } from "payload"
import { cache } from "react"

import { PageHeader } from "@/components/layout/PageHeader"
import { RenderBlocks } from "@/components/layout/RenderBlocks"
import { RenderHero } from "@/payload/blocks/HeroBlock/RenderHero"
import { generateMeta } from "@/utilities/generateMeta"
import configPromise from "@payload-config"

type Args = {
  params: Promise<{
    slug?: string
  }>
  searchParams: Promise<{
    week?: string
  }>
}

export default async function Page({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: Args) {
  const { slug = "home" } = await paramsPromise
  const searchParams = await searchParamsPromise
  const decodedSlug = decodeURIComponent(slug)

  const page = await queryPageBySlug({
    slug: decodedSlug,
  })

  if (!page) {
    notFound()
  }

  const { hero, layout, pageHeader } = page

  return (
    <article>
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

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = "home" } = await paramsPromise
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({
    slug: decodedSlug,
  })

  return generateMeta({ doc: page })
}

const queryPageBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: "pages",
    draft,
    depth: 2,
    limit: 1,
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
