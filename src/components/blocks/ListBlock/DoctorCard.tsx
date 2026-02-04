import Link from "next/link"
import React from "react"
import { MoveRight } from "lucide-react"

import { ImageMedia } from "@/components/Media/ImageMedia"
import { Doctor } from "@/payload-types"

export const DoctorCard = ({ doc }: { doc: Doctor }) => {
  return (
    <Link href={`/orvosaink/${doc.slug}`} className="doctors-card">
      <div className="doctors-card__image">
        <ImageMedia resource={doc.photo} fill alt={doc.fullName} />
      </div>
      <div className="doctors-card__content">
        <h3 className="doctors-card__name">{doc.fullName}</h3>
        <p className="doctors-card__position">{doc.position}</p>
        <span className="doctors-card__link">
          Bővebben
          <MoveRight className="doctors-card__link-icon" />
        </span>
      </div>
    </Link>
  )
}
