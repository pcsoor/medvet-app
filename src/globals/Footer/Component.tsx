import { Mail, MapPin, Phone } from "lucide-react"
import Link from "next/link"
import { getPayload } from "payload"

import { mergeBusinessHours, type MergedHoursEntry } from "@/lib/hours"
import { getHref } from "@/utilities/formatLink"
import configPromise from "@payload-config"

import type { BusinessHour, Contact, Footer as FooterType } from "@/payload-types"

const dayTranslations: Record<string, string> = {
  Monday: "Hétfő",
  Tuesday: "Kedd",
  Wednesday: "Szerda",
  Thursday: "Csütörtök",
  Friday: "Péntek",
  Saturday: "Szombat",
  Sunday: "Vasárnap",
}

/**
 * Translates day range string from English to Hungarian
 * e.g., "Monday - Friday" -> "Hétfő - Péntek"
 */
function translateDayRange(days: string): string {
  // Check if it's a range (contains " - ")
  if (days.includes(" - ")) {
    const [start, end] = days.split(" - ")
    const startTranslated = dayTranslations[start] || start
    const endTranslated = dayTranslations[end] || end
    return `${startTranslated} - ${endTranslated}`
  }
  // Single day
  return dayTranslations[days] || days
}

function MergedHoursRow({ entry }: { entry: MergedHoursEntry }) {
  const dayLabel = translateDayRange(entry.days)

  if (entry.closed) {
    return (
      <div className="footer__hours-row">
        <span className="footer__hours-day">{dayLabel}</span>
        <span className="footer__hours-time">Zárva</span>
      </div>
    )
  }

  if (entry.slots.length === 0) {
    return (
      <div className="footer__hours-row">
        <span className="footer__hours-day">{dayLabel}</span>
        <span className="footer__hours-time">-</span>
      </div>
    )
  }

  return (
    <div className="footer__hours-entry">
      {entry.slots.map((slot, index) => (
        <div key={slot.id || index} className="footer__hours-row">
          {index === 0 && <span className="footer__hours-day">{dayLabel}</span>}
          {index > 0 && <span className="footer__hours-day" />}
          <span className="footer__hours-time">
            {slot.openingTime} - {slot.closingTime}
          </span>
        </div>
      ))}
    </div>
  )
}

export async function Footer() {
  const payload = await getPayload({ config: configPromise })

  const [footerData, contactData, businessHoursData] = await Promise.all([
    payload.findGlobal({ slug: "footer", depth: 1 }) as Promise<FooterType>,
    payload.findGlobal({ slug: "contact", depth: 1 }) as Promise<Contact>,
    payload.findGlobal({ slug: "business-hours", depth: 1 }) as Promise<BusinessHour>,
  ])

  const { copyrightText, links } = footerData
  const { address, phoneNumber, email, googleMapsUrl } = contactData
  const mergedHours = mergeBusinessHours(businessHoursData)

  const mapsUrl = googleMapsUrl || `https://maps.google.com/?q=${encodeURIComponent(address)}`

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__column">
            <h3 className="footer__brand">Med.Vet. Állatklinika</h3>
            <p className="footer__description">
              Ut enim ad minim veniam, quis nostrud exercitation ullamco
            </p>
          </div>

          <div className="footer__column">
            <h5 className="footer__title">Elérhetőségek</h5>
            <ul className="footer__contact-list">
              <li>
                <Link href={`tel:${phoneNumber}`} className="footer__link">
                  <Phone className="footer__icon" />
                  <span>{phoneNumber}</span>
                </Link>
              </li>
              <li>
                <Link href={`mailto:${email}`} className="footer__link">
                  <Mail className="footer__icon" />
                  <span>{email}</span>
                </Link>
              </li>
              <li>
                <Link
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__link"
                >
                  <MapPin className="footer__icon" />
                  <span>{address}</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer__column">
            <h5 className="footer__title">Nyitvatartás</h5>
            <div className="footer__hours">
              {mergedHours.map((entry, index) => (
                <div className="footer__hours-wrapper">
                  <MergedHoursRow key={index} entry={entry} />
                </div>
              ))}
            </div>
          </div>

          <div className="footer__column">
            <h5 className="footer__title">Linkek</h5>
            <ul className="footer__nav-list">
              {links?.map((link) => {
                const href = link.linkType === "custom" ? link.url : getHref(link.destination)

                return (
                  <li key={link.id}>
                    <Link
                      href={href || "#"}
                      className="footer__link"
                      {...(link.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div className="footer__divider" />
        <p className="footer__copyright">{copyrightText}</p>
      </div>
    </footer>
  )
}
