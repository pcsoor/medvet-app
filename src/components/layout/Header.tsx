import { Calendar } from "lucide-react"
import { getLocale } from "next-intl/server"
import { getPayload, TypedLocale } from "payload"
import React from "react"

import { LogoLink } from "@/components/layout/LogoLink"
import { MobileMenu } from "@/components/layout/MobileMenu"
import { NavLink, type NavItem } from "@/components/layout/NavLink"
import { Button } from "@/components/ui/Button"
import { getLocalizedUrl } from "@/lib/getLocalizedUrl"
import { type SiteLabel } from "@/payload-types"
import { getHref } from "@/utilities/formatLink"
import { isMediaObject } from "@/utilities/media"
import configPromise from "@payload-config"

import { StickyHeader } from "./StickyHeader"

export async function Header() {
  const locale = (await getLocale()) as TypedLocale
  const payload = await getPayload({ config: configPromise })

  const [headerData, siteLabels] = await Promise.all([
    payload.findGlobal({ slug: "header", depth: 1, locale }),
    payload.findGlobal({ slug: "site-labels", locale }) as Promise<SiteLabel>,
  ])

  const { logo, links, cta } = headerData

  const logoData =
    logo && isMediaObject(logo) && logo.url
      ? { url: logo.url, alt: logo.alt || "Med.Vet. Logo" }
      : null

  const navItems: NavItem[] = (links || [])
    .map((item, index) => {
      const rawHref = item.linkType === "custom" ? item.url : getHref(item.destination)
      if (!rawHref) return null

      const href = getLocalizedUrl(rawHref, locale)

      return {
        id: item.id || `nav-${index}`,
        label: item.label,
        href,
        newTab: item.newTab ?? null,
      }
    })
    .filter((item): item is NavItem => item !== null)

  const rawCtaHref = cta?.linkType === "custom" ? cta?.url : getHref(cta?.destination)
  const ctaHref = rawCtaHref ? getLocalizedUrl(rawCtaHref, locale) : null

  const ctaItem: NavItem | null =
    ctaHref && cta?.label
      ? {
          id: "header-cta",
          label: cta.label,
          href: ctaHref,
          newTab: cta.newTab ?? null,
        }
      : null

  return (
    <StickyHeader>
      <header className="header">
        <div className="header__container">
          <div className="header__logo">
            {logoData && <LogoLink url={logoData.url} alt={logoData.alt} />}
          </div>

          <div className="header__nav">
            <nav>
              <ul className="header__nav__list">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <NavLink item={item}>{item.label}</NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            {ctaItem && (
              <div className="header__cta">
                <NavLink item={ctaItem}>
                  <Button size="md" iconLeft={<Calendar size={16} />}>
                    {ctaItem.label}
                  </Button>
                </NavLink>
              </div>
            )}

            <MobileMenu
              navItems={navItems}
              cta={ctaItem}
              menuOpenLabel={siteLabels.menuOpenLabel ?? "Menü megnyitása"}
              menuCloseLabel={siteLabels.menuCloseLabel ?? "Menü bezárása"}
              mobileNavLabel={siteLabels.mobileNavLabel ?? "Mobil navigáció"}
            />
          </div>
        </div>
      </header>
    </StickyHeader>
  )
}
