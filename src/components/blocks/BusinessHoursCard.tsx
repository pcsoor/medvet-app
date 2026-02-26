import { Phone } from "lucide-react"
import Link from "next/link"
import { getPayload } from "payload"

import { mergeBusinessHours, translateDayRange, type MergedHoursEntry } from "@/lib/hours"
import configPromise from "@payload-config"

import type { BusinessHour, Contact } from "@/payload-types"

function HoursRow({ entry }: { entry: MergedHoursEntry }) {
  const dayLabel = translateDayRange(entry.days)

  if (entry.closed) {
    return (
      <div className="bh-card__hours-row">
        <span className="bh-card__hours-day">{dayLabel}</span>
        <span className="bh-card__hours-time">Zárva</span>
      </div>
    )
  }

  if (entry.slots.length === 0) {
    return (
      <div className="bh-card__hours-row">
        <span className="bh-card__hours-day">{dayLabel}</span>
        <span className="bh-card__hours-time">-</span>
      </div>
    )
  }

  return (
    <div className="bh-card__hours-entry">
      {entry.slots.map((slot, index) => (
        <div key={slot.id || index} className="bh-card__hours-row">
          {index === 0 && <span className="bh-card__hours-day">{dayLabel}</span>}
          {index > 0 && <span className="bh-card__hours-day" />}
          <span className="bh-card__hours-time">
            {slot.openingTime} - {slot.closingTime}
          </span>
        </div>
      ))}
    </div>
  )
}

interface BusinessHoursCardProps {
  title?: string
  showPhone?: boolean
}

export async function BusinessHoursCard({
  title = "Nyitvatartás",
  showPhone = false,
}: BusinessHoursCardProps) {
  const payload = await getPayload({ config: configPromise })

  const [businessHoursData, contactData] = await Promise.all([
    payload.findGlobal({ slug: "business-hours", depth: 1 }) as Promise<BusinessHour>,
    showPhone
      ? (payload.findGlobal({ slug: "contact", depth: 1 }) as Promise<Contact>)
      : Promise.resolve(null),
  ])

  const mergedHours = mergeBusinessHours(businessHoursData)

  return (
    <div className="bh-card">
      <h3 className="bh-card__title">{title}</h3>

      {showPhone && contactData?.phoneNumber && (
        <div className="bh-card__contact">
          <div className="bh-card__contact-row">
            <Phone size={14} />
            <span className="bh-card__contact-label">Telefonszám:</span>
            <Link href={`tel:${contactData.phoneNumber}`} className="bh-card__contact-value">
              {contactData.phoneNumber}
            </Link>
          </div>
        </div>
      )}

      <div
        className={`bh-card__hours-section${showPhone ? " bh-card__hours-section--bordered" : ""}`}
      >
        {showPhone && <span className="bh-card__hours-title">Nyitvatartás:</span>}
        <div className="bh-card__hours">
          {mergedHours.map((entry, index) => (
            <HoursRow key={index} entry={entry} />
          ))}
        </div>
      </div>
    </div>
  )
}
