import { ArrowRight } from "lucide-react"
import Image from "next/image"
import React from "react"

import { Link } from "@/i18n/routing"
import { Service } from "@/payload-types"
import { isMediaObject } from "@/utilities/media"

export const ServiceCard = ({ icon, title, shortDescription, slug }: Service) => {
  const iconData =
    icon && isMediaObject(icon) && icon.url
      ? { url: icon.url, alt: icon.alt || "Med.Vet. icon" }
      : null

  return (
    <Link
      href={{ pathname: "/szolgaltatasok/[slug]", params: { slug: slug ?? "" } }}
      className="services-card"
    >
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
