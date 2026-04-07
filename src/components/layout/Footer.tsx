import configPromise from "@payload-config"
import { Mail, MapPin, Phone } from "lucide-react"
import { getLocale } from "next-intl/server"
import { getPayload, TypedLocale } from "payload"

import type { BusinessHour, Contact, Footer as FooterType, SiteLabel } from "@/payload-types"

import { type NavItem, NavLink } from "@/components/layout/NavLink"
import { Link } from "@/i18n/routing"
import { mergeBusinessHours, translateDayRange, type MergedHoursEntry } from "@/lib/hours"
import { getHref } from "@/utilities/formatLink"

function MergedHoursRow({ entry, closedLabel }: { entry: MergedHoursEntry; closedLabel: string }) {
  const dayLabel = translateDayRange(entry.days)

  if (entry.closed) {
    return (
      <div className="footer__hours-row">
        <span className="footer__hours-day">{dayLabel}</span>
        <span className="footer__hours-time">{closedLabel}</span>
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
  const locale = (await getLocale()) as TypedLocale
  const payload = await getPayload({ config: configPromise })

  const [footerData, contactData, businessHoursData, siteLabels] = await Promise.all([
    payload.findGlobal({ slug: "footer", depth: 1, locale }) as Promise<FooterType>,
    payload.findGlobal({ slug: "contact", depth: 1, locale }) as Promise<Contact>,
    payload.findGlobal({ slug: "business-hours", depth: 1, locale }) as Promise<BusinessHour>,
    payload.findGlobal({ slug: "site-labels", locale }) as Promise<SiteLabel>,
  ])

  const {
    copyrightText,
    links,
    description,
    contactColumnTitle,
    hoursColumnTitle,
    linksColumnTitle,
    developedByText,
    developerText,
    developerReferenceUrl,
  } = footerData
  const { companyName, address, phoneNumber, email, googleMapsUrl } = contactData
  const mergedHours = mergeBusinessHours(businessHoursData)
  const closedLabel = siteLabels.calendarClosed ?? "Zárva"

  const navItems: NavItem[] = (links || [])
    .map((link, index) => {
      const href = link.linkType === "custom" ? link.url : getHref(link.destination)
      if (!href) return null
      return {
        id: link.id || `footer-nav-${index}`,
        label: link.label,
        href,
        newTab: link.newTab ?? null,
      }
    })
    .filter((item): item is NavItem => item !== null)

  const mapsUrl = googleMapsUrl || `https://maps.google.com/?q=${encodeURIComponent(address)}`

  const isDeveloperExists = developerText && developerReferenceUrl && developedByText

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__column">
            <h3 className="footer__brand">{companyName}</h3>
            {description && <p className="footer__description">{description}</p>}
          </div>

          <div className="footer__column">
            <h5 className="footer__title">{contactColumnTitle ?? "Elérhetőségek"}</h5>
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
            <h5 className="footer__title">{hoursColumnTitle ?? "Nyitvatartás"}</h5>
            <div className="footer__hours">
              {mergedHours.map((entry, index) => (
                <div className="footer__hours-wrapper" key={index}>
                  <MergedHoursRow key={index} entry={entry} closedLabel={closedLabel} />
                </div>
              ))}
            </div>
          </div>

          <div className="footer__column">
            <h5 className="footer__title">{linksColumnTitle ?? "Linkek"}</h5>
            <ul className="footer__nav-list">
              {navItems.map((item) => (
                <li key={item.id}>
                  <NavLink item={item} className="footer__link">
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer__divider" />
        <div className="footer__bottom-section">
          <p className="footer__copyright">
            {copyrightText?.replace(/\d{4}/, String(new Date().getFullYear())) ?? copyrightText}
          </p>
          {isDeveloperExists && (
            <span>
              {developedByText}{" "}
              <Link
                href={developerReferenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__link"
              >
                {developerText}
              </Link>
            </span>
          )}
        </div>
      </div>
    </footer>
  )
}
