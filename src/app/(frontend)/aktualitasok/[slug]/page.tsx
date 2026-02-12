import { notFound } from "next/navigation"
import { getPayload } from "payload"
import { RichText } from "@payloadcms/richtext-lexical/react"

import { RenderHero } from "@/heros/RenderHero"
import configPromise from "@payload-config"

type BlogPageProps = {
  params: Promise<{ slug: string }>
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { slug } = await params
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: "blog",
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
      <div className="blog-content bg-light-2">
        <div className="container">
          {post.content && <RichText data={post.content} />}
        </div>
      </div>
    </>
  )
}
