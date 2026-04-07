import configPromise from "@payload-config"
import { MapPin, Phone } from "lucide-react"
import { getLocale } from "next-intl/server"
import { getPayload, TypedLocale } from "payload"

import type { BusinessHour, Contact, SiteLabel } from "@/payload-types"

import { Link } from "@/i18n/routing"
import { mergeBusinessHours, translateDayRange, type MergedHoursEntry } from "@/lib/hours"

function HoursRow({ entry, closedLabel }: { entry: MergedHoursEntry; closedLabel: string }) {
  const dayLabel = translateDayRange(entry.days)

  if (entry.closed) {
    return (
      <div className="bh-card__hours-row">
        <span className="bh-card__hours-day">{dayLabel}</span>
        <span className="bh-card__hours-time">{closedLabel}</span>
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

export async function BusinessHoursCard() {
  const locale = (await getLocale()) as TypedLocale
  const payload = await getPayload({ config: configPromise })

  const [businessHoursData, contactData, siteLabels] = await Promise.all([
    payload.findGlobal({ slug: "business-hours", depth: 1, locale }) as Promise<BusinessHour>,
    payload.findGlobal({ slug: "contact", depth: 1, locale }) as Promise<Contact>,
    payload.findGlobal({ slug: "site-labels", locale }) as Promise<SiteLabel>,
  ])

  const mergedHours = mergeBusinessHours(businessHoursData)
  const closedLabel = siteLabels.calendarClosed ?? "Zárva"
  const cardTitle = siteLabels.bhCardTitle ?? "Nyitvatartás"

  const mapsUrl =
    contactData.googleMapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contactData.address)}`

  return (
    <div className="bh-card">
      <h3 className="bh-card__title">{cardTitle}</h3>

      <div className="bh-card__hours">
        {mergedHours.map((entry, index) => (
          <HoursRow key={index} entry={entry} closedLabel={closedLabel} />
        ))}
      </div>

      <div className="bh-card__actions">
        {contactData.phoneNumber && (
          <Link href={`tel:${contactData.phoneNumber}`} className="bh-card__call-btn">
            <Phone size={16} />
            <span>{contactData.phoneNumber}</span>
          </Link>
        )}
        <Link
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bh-card__directions"
        >
          <MapPin size={14} />
          <span>Útvonaltervezés</span>
        </Link>
      </div>
    </div>
  )
}
