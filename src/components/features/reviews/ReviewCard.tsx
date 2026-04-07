import { Star } from "lucide-react"
import Image from "next/image"

import type { Review } from "@/payload-types"

import { isMediaObject } from "@/utilities/media"

export function ReviewCard({ authorName, profilePhoto, rating, text }: Review) {
  const photo =
    profilePhoto && isMediaObject(profilePhoto) && profilePhoto.url
      ? { url: profilePhoto.url, alt: profilePhoto.alt || authorName }
      : null

  return (
    <div className="review-card">
      <div className="review-card__top">
        <div className="review-card__stars">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} size={14} fill={i < rating ? "currentColor" : "none"} />
          ))}
        </div>
        <span className="review-card__quote">&ldquo;</span>
      </div>

      {text && <p className="review-card__text">{text}</p>}

      <div className="review-card__author">
        {photo && (
          <Image
            className="review-card__avatar"
            src={photo.url}
            alt={photo.alt}
            width={36}
            height={36}
          />
        )}
        <p className="review-card__name">{authorName}</p>
      </div>
    </div>
  )
}
