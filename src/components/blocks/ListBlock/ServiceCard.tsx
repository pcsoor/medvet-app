import { ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import React from "react"

import { isMediaObject } from "@/utilities/media"
import { Service } from "@/payload-types"

export const ServiceCard = ({ icon, title, shortDescription, slug }: Service) => {
  const iconData =
    icon && isMediaObject(icon) && icon.url
      ? { url: icon.url, alt: icon.alt || "Med.Vet. icon" }
      : null

  return (
    <Link href={`/szolgaltatasok/${slug}`} className="services-card">
      <div className="services-card__top">
        {iconData && (
          <div className="services-card__icon">
            <Image src={iconData.url} alt={iconData.alt} width={28} height={28} />
          </div>
        )}

        <div className="services-card__arrow">
          <ArrowRight size={20} />
        </div>
      </div>

      <div className="services-card__content">
        <h3>{title}</h3>
        <p>{shortDescription}</p>
      </div>
    </Link>
  )
}
