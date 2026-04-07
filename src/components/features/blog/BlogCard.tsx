import { MoveRight, Calendar } from "lucide-react"
import Image from "next/image"
import React from "react"

import { Link } from "@/i18n/routing"
import { Post } from "@/payload-types"
import { isMediaObject } from "@/utilities/media"

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("hu-HU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

interface BlogCardProps extends Post {
  readMoreLabel?: string
}

export const BlogCard = ({
  title,
  slug,
  thumbnail,
  excerpt,
  publishedAt,
  readMoreLabel,
}: BlogCardProps) => {
  const thumbnailData =
    thumbnail && isMediaObject(thumbnail) && thumbnail.url
      ? { url: thumbnail.url, alt: thumbnail.alt || title }
      : null

  return (
    <Link
      href={{ pathname: "/aktualitasok/[slug]", params: { slug: slug ?? "" } }}
      className="blog-card"
    >
      {thumbnailData && (
        <div className="blog-card__thumbnail">
          <Image
            src={thumbnailData.url}
            alt={thumbnailData.alt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
      )}

      <div className="blog-card__body">
        <div className="blog-card__meta">
          <Calendar size={14} />
          <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
        </div>

        <h3 className="blog-card__title">{title}</h3>

        {excerpt && <p className="blog-card__excerpt">{excerpt}</p>}

        <span className="blog-card__link">
          {readMoreLabel ?? "Tovább olvasom"}
          <MoveRight size={16} />
        </span>
      </div>
    </Link>
  )
}
