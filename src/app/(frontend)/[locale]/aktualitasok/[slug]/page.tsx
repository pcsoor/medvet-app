import configPromise from "@payload-config"
import { RichText } from "@payloadcms/richtext-lexical/react"
import { notFound } from "next/navigation"
import { getPayload, TypedLocale } from "payload"

import { JsonLd } from "@/components/seo/JsonLd"
import { SetAlternateLocales } from "@/contexts/AlternateLocales"
import { assertLocale } from "@/i18n/assertLocale"
import localization from "@/i18n/localization"
import { permanentRedirect } from "@/i18n/routing"
import { getCachedGlobal } from "@/lib/getCachedGlobal"
import { getDocAlternates } from "@/lib/getDocAlternates"
import { RenderHero } from "@/payload/blocks/HeroBlock/RenderHero"
import { getServerSideURL } from "@/utilities/getURL"
import { richTextConverters } from "@/utilities/richTextConverters"
import { buildBlogPostingLd } from "@/utilities/structuredData"

type BlogPageProps = {
  params: Promise<{ slug: string; locale: TypedLocale }>
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { slug, locale } = await params
  assertLocale(locale)
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: "posts",
    depth: 2,
    locale,
    where: {
      slug: {
        equals: slug,
      },
      or: [
        {
          isVisible: {
            equals: true,
          },
        },
        {
          isVisible: {
            exists: false,
          },
        },
      ],
    },
  })

  const post = result.docs[0]

  if (!post) {
    // The slug may have been renamed in the admin: send old links to the new URL.
    const moved = await payload.find({
      collection: "posts",
      depth: 0,
      limit: 1,
      locale,
      select: { slug: true },
      where: {
        previousSlugs: { in: [slug] },
        or: [{ isVisible: { equals: true } }, { isVisible: { exists: false } }],
      },
    })
    const newSlug = moved.docs[0]?.slug
    if (newSlug && newSlug !== slug) {
      permanentRedirect({
        href: { pathname: "/aktualitasok/[slug]", params: { slug: newSlug } },
        locale,
      })
    }
    return notFound()
  }

  const contact = await getCachedGlobal({ slug: "contact", locale })

  const articleLd = buildBlogPostingLd({
    post,
    locale: locale as "hu" | "en",
    defaultLocale: localization.defaultLocale as "hu" | "en",
    siteUrl: getServerSideURL(),
    orgName: contact.companyName,
  })

  const alternates = await getDocAlternates({
    collection: "posts",
    id: post.id,
    currentLocale: locale,
    pathname: "/aktualitasok/[slug]",
  })

  return (
    <>
      <JsonLd id="ld-article" data={articleLd} />
      <SetAlternateLocales alternates={alternates} />
      <RenderHero {...post.hero} />
      <div className="blog-content">
        <div className="container rich-text">
          {post.content && <RichText data={post.content} converters={richTextConverters} />}
        </div>
      </div>
    </>
  )
}
