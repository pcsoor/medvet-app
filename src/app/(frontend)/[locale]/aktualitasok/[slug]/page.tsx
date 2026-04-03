import { RichText } from "@payloadcms/richtext-lexical/react"
import { notFound } from "next/navigation"
import { getPayload } from "payload"

import { RenderHero } from "@/payload/blocks/HeroBlock/RenderHero"
import { richTextConverters } from "@/utilities/richTextConverters"
import configPromise from "@payload-config"

type BlogPageProps = {
  params: Promise<{ slug: string }>
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { slug } = await params
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: "posts",
    depth: 2,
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

  return (
    <>
      <RenderHero {...post.hero} />
      <div className="blog-content">
        <div className="container rich-text">
          {post.content && <RichText data={post.content} converters={richTextConverters} />}
        </div>
      </div>
    </>
  )
}
