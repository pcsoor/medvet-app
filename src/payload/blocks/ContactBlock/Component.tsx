import configPromise from "@payload-config"
import { Clock, Mail, MapPin, Phone } from "lucide-react"
import { getLocale } from "next-intl/server"
import { getPayload, TypedLocale } from "payload"

import { ContactForm } from "./ContactForm"

import type { BusinessHour, Contact, SiteLabel } from "@/payload-types"

import { mergeBusinessHours, translateDayRange, type MergedHoursEntry } from "@/lib/hours"

interface ContactSectionProps {
  mapZoom?: number | null
}

function HoursRow({
  entry,
  closedLabel,
  locale,
}: {
  entry: MergedHoursEntry
  closedLabel: string
  locale: string
}) {
  const dayLabel = translateDayRange(entry.days, locale)

  if (entry.closed) {
    return (
      <div className="contact-info__hours-row">
        <span className="contact-info__hours-day">{dayLabel}</span>
        <span className="contact-info__hours-time">{closedLabel}</span>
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
  const locale = (await getLocale()) as TypedLocale
  const payload = await getPayload({ config: configPromise })

  const [contactData, businessHoursData, siteLabels] = await Promise.all([
    payload.findGlobal({ slug: "contact", depth: 1, locale }) as Promise<Contact>,
    payload.findGlobal({ slug: "business-hours", depth: 1, locale }) as Promise<BusinessHour>,
    payload.findGlobal({ slug: "site-labels", locale }) as Promise<SiteLabel>,
  ])

  const {
    companyName,
    address,
    phoneNumber,
    email,
    googleMapsUrl,
    formHeading,
    formSuccessMessage,
    addressTitle,
    phoneTitle,
    hoursTitle,
    emailTitle,
    emailNote,
  } = contactData
  const mergedHours = mergeBusinessHours(businessHoursData)
  const mapsUrl = googleMapsUrl || `https://maps.google.com/?q=${encodeURIComponent(address)}`
  const zoom = mapZoom ?? 15
  const closedLabel = siteLabels.calendarClosed ?? "Zárva"
  const mapTitleSuffix = siteLabels.mapTitleSuffix ?? "térkép"

  const embedUrl = `https://www.google.com/maps/embed/v1/place?key=${process.env.GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(address)}&zoom=${zoom}`

  const formLabels = {
    nameLabel: contactData.formNameLabel ?? "Név",
    namePlaceholder: contactData.formNamePlaceholder ?? "Teljes név",
    emailLabel: contactData.formEmailLabel ?? "Email",
    emailPlaceholder: contactData.formEmailPlaceholder ?? "pelda@email.hu",
    phoneLabel: contactData.formPhoneLabel ?? "Telefonszám",
    phonePlaceholder: contactData.formPhonePlaceholder ?? "+36 30 123 4567",
    subjectLabel: contactData.formSubjectLabel ?? "Tárgy",
    subjectPlaceholder: contactData.formSubjectPlaceholder ?? "Miben segíthetünk?",
    messageLabel: contactData.formMessageLabel ?? "Üzenet",
    messagePlaceholder: contactData.formMessagePlaceholder ?? "Írja le kérdését vagy üzenetét...",
    submitButton: contactData.formSubmitButton ?? "Üzenet küldése",
    submittingButton: contactData.formSubmittingButton ?? "Küldés...",
    errorMessage: contactData.formErrorMessage ?? "Hiba történt az üzenet küldése közben.",
  }

  return (
    <section className="contact-section">
      <div className="contact-section__inner">
        <div className="contact-grid">
          <div className="contact-grid__form">
            <h2 className="contact-grid__heading">{formHeading ?? "Írjon nekünk"}</h2>
            <ContactForm
              successMessage={
                formSuccessMessage ??
                "Köszönjük megkeresését! Hamarosan felvesszük Önnel a kapcsolatot."
              }
              labels={formLabels}
            />
          </div>

          <div className="contact-grid__info">
            <div className="contact-info">
              <div className="contact-info__card">
                <div className="contact-info__icon-circle">
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 className="contact-info__title">
                    {addressTitle ?? "Keresse fel rendelőnket"}
                  </h3>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-info__value contact-info__link"
                  >
                    {address}
                  </a>
                </div>
              </div>

              <div className="contact-info__card">
                <div className="contact-info__icon-circle">
                  <Phone size={20} />
                </div>
                <div>
                  <h3 className="contact-info__title">{phoneTitle ?? "Hívjon bennünket"}</h3>
                  <a href={`tel:${phoneNumber}`} className="contact-info__value contact-info__link">
                    {phoneNumber}
                  </a>
                </div>
              </div>

              <div className="contact-info__card">
                <div className="contact-info__icon-circle">
                  <Clock size={20} />
                </div>
                <div>
                  <h3 className="contact-info__title">{hoursTitle ?? "Nyitvatartás"}</h3>
                  <div className="contact-info__hours">
                    {mergedHours.map((entry, index) => (
                      <HoursRow
                        key={index}
                        entry={entry}
                        closedLabel={closedLabel}
                        locale={locale}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="contact-info__card">
                <div className="contact-info__icon-circle">
                  <Mail size={20} />
                </div>
                <div>
                  <h3 className="contact-info__title">{emailTitle ?? "Írjon e-mailt"}</h3>
                  <a href={`mailto:${email}`} className="contact-info__value contact-info__link">
                    {email}
                  </a>
                  <p className="contact-info__note">
                    {emailNote ?? "1-2 munkanapon belül válaszolunk Önnek"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="contact-map">
        <iframe
          src={embedUrl}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={`${companyName} - ${mapTitleSuffix}`}
        />
      </div>
    </section>
  )
}
