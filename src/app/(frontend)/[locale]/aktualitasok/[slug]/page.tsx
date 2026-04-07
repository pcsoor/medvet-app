import configPromise from "@payload-config"
import { RichText } from "@payloadcms/richtext-lexical/react"
import { notFound } from "next/navigation"
import { getPayload, TypedLocale } from "payload"

import { SetAlternateLocales } from "@/contexts/AlternateLocales"
import { getDocAlternates } from "@/lib/getDocAlternates"
import { RenderHero } from "@/payload/blocks/HeroBlock/RenderHero"
import { richTextConverters } from "@/utilities/richTextConverters"

type BlogPageProps = {
  params: Promise<{ slug: string; locale: TypedLocale }>
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { slug, locale } = await params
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

  if (!post) return notFound()

  const alternates = await getDocAlternates({
    collection: "posts",
    id: post.id,
    currentLocale: locale,
    pathname: "/aktualitasok/[slug]",
  })

  return (
    <>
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
