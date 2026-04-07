import { MoveRight } from "lucide-react"
import React from "react"

import { ImageMedia } from "@/components/media/ImageMedia"
import { Link } from "@/i18n/routing"
import { Doctor } from "@/payload-types"

export const DoctorCard = ({ doc, readMoreLabel }: { doc: Doctor; readMoreLabel?: string }) => {
  return (
    <Link
      href={{ pathname: "/orvosaink/[slug]", params: { slug: doc.slug ?? "" } }}
      className="doctors-card"
    >
      <div className="doctors-card__image">
        <ImageMedia resource={doc.photo} fill alt={doc.fullName} />
      </div>
      <div className="doctors-card__content">
        <h3 className="doctors-card__name">{doc.fullName}</h3>
        <p className="doctors-card__position">{doc.position}</p>
        <span className="doctors-card__link">
          {readMoreLabel ?? "Bővebben"}
          <MoveRight size={16} />
        </span>
      </div>
    </Link>
  )
}
