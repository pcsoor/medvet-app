import configPromise from "@payload-config"
import { MapPin, Phone } from "lucide-react"
import { getLocale } from "next-intl/server"
import { getPayload, TypedLocale } from "payload"

import type { Contact, TopBar as TopBarType } from "@/payload-types"

import { LocaleSwitcher } from "@/components/features/locale-switcher/LocaleSwitcher"
import { Media } from "@/components/media"

export async function TopBar() {
  const locale = (await getLocale()) as TypedLocale
  const payload = await getPayload({ config: configPromise })

  const [topBarData, contactData] = await Promise.all([
    payload.findGlobal({ slug: "top-bar", locale }) as Promise<TopBarType>,
    payload.findGlobal({ slug: "contact", locale }) as Promise<Contact>,
  ])

  if (!topBarData?.isEnabled) return null

  const mapsUrl =
    contactData.googleMapsUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(contactData.address)}`

  return (
    <section className="topbar">
      <div className="topbar__container">
        <div className="topbar__info">
          {contactData.address && (
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline text-sm">{contactData.address}</span>
            </a>
          )}
          {contactData.phoneNumber && (
            <a href={`tel:${contactData.phoneNumber.replace(/[^0-9+]/g, "")}`}>
              <Phone className="h-4 w-4" />
              <span className="text-sm">{contactData.phoneNumber}</span>
            </a>
          )}
        </div>

        <div className="topbar__right">
          <div className="topbar__social">
            {topBarData.socialLink?.url && (
              <a href={topBarData.socialLink.url} target="_blank" rel="noopener noreferrer">
                {topBarData.socialLink.icon && typeof topBarData.socialLink.icon === "object" && (
                  <div className="w-4 h-4 relative">
                    <Media resource={topBarData.socialLink.icon} fill />
                  </div>
                )}
                <span>{topBarData.socialLink.text}</span>
              </a>
            )}
          </div>

          <LocaleSwitcher />
        </div>
      </div>
    </section>
  )
}
