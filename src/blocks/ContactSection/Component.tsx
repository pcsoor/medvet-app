import { Clock, Mail, MapPin, Phone } from "lucide-react"
import Link from "next/link"
import { getPayload } from "payload"

import { mergeBusinessHours, translateDayRange, type MergedHoursEntry } from "@/lib/hours"
import configPromise from "@payload-config"

import { ContactForm } from "./ContactForm"

import type { BusinessHour, Contact } from "@/payload-types"

interface ContactSectionProps {
  mapZoom?: number | null
}

function HoursRow({ entry }: { entry: MergedHoursEntry }) {
  const dayLabel = translateDayRange(entry.days)

  if (entry.closed) {
    return (
      <div className="contact-info__hours-row">
        <span className="contact-info__hours-day">{dayLabel}</span>
        <span className="contact-info__hours-time">Zárva</span>
      </div>
    )
  }

  if (entry.slots.length === 0) {
    return (
      <div className="contact-info__hours-row">
        <span className="contact-info__hours-day">{dayLabel}</span>
        <span className="contact-info__hours-time">-</span>
      </div>
    )
  }

  return (
    <div className="contact-info__hours-entry">
      {entry.slots.map((slot, index) => (
        <div key={slot.id || index} className="contact-info__hours-row">
          {index === 0 && <span className="contact-info__hours-day">{dayLabel}</span>}
          {index > 0 && <span className="contact-info__hours-day" />}
          <span className="contact-info__hours-time">
            {slot.openingTime} - {slot.closingTime}
          </span>
        </div>
      ))}
    </div>
  )
}

export async function ContactSectionBlock({ mapZoom }: ContactSectionProps) {
  const payload = await getPayload({ config: configPromise })

  const [contactData, businessHoursData] = await Promise.all([
    payload.findGlobal({ slug: "contact", depth: 1 }) as Promise<Contact>,
    payload.findGlobal({ slug: "business-hours", depth: 1 }) as Promise<BusinessHour>,
  ])

  const { companyName, address, phoneNumber, email, googleMapsUrl } = contactData
  const mergedHours = mergeBusinessHours(businessHoursData)
  const mapsUrl = googleMapsUrl || `https://maps.google.com/?q=${encodeURIComponent(address)}`
  const zoom = mapZoom ?? 15

  const embedUrl = `https://www.google.com/maps/embed/v1/place?key=${process.env.GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(address)}&zoom=${zoom}`

  return (
    <section className="contact-section">
      <div className="contact-section__inner">
        <div className="contact-grid">
          {/* Left column: Contact form */}
          <div className="contact-grid__form">
            <h2 className="contact-grid__heading">Írjon nekünk</h2>
            <ContactForm />
          </div>

          {/* Right column: Contact info */}
          <div className="contact-grid__info">
            <div className="contact-info">
              <h3 className="contact-info__heading">Elérhetőségek</h3>

              <ul className="contact-info__list">
                <li className="contact-info__item">
                  <Phone size={18} className="contact-info__icon" />
                  <div>
                    <span className="contact-info__label">Telefon</span>
                    <Link
                      href={`tel:${phoneNumber}`}
                      className="contact-info__value contact-info__link"
                    >
                      {phoneNumber}
                    </Link>
                  </div>
                </li>

                <li className="contact-info__item">
                  <Mail size={18} className="contact-info__icon" />
                  <div>
                    <span className="contact-info__label">Email</span>
                    <Link
                      href={`mailto:${email}`}
                      className="contact-info__value contact-info__link"
                    >
                      {email}
                    </Link>
                  </div>
                </li>

                <li className="contact-info__item">
                  <MapPin size={18} className="contact-info__icon" />
                  <div>
                    <span className="contact-info__label">Cím</span>
                    <Link
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-info__value contact-info__link"
                    >
                      {address}
                    </Link>
                  </div>
                </li>

                <li className="contact-info__item">
                  <Clock size={18} className="contact-info__icon" />
                  <div>
                    <span className="contact-info__label">Nyitvatartás</span>
                    <div className="contact-info__hours">
                      {mergedHours.map((entry, index) => (
                        <HoursRow key={index} entry={entry} />
                      ))}
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width Google Maps */}
      <div className="contact-map">
        <iframe
          src={embedUrl}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={`${companyName} - térkép`}
        />
      </div>
    </section>
  )
}
