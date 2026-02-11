import { Calendar } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { getPayload } from "payload"
import React from "react"

import { MobileMenu, type NavItem } from "@/components/layout/MobileMenu"
import { Button } from "@/components/ui/Button"
import { getHref } from "@/utilities/formatLink"
import { isMediaObject } from "@/utilities/media"
import configPromise from "@payload-config"

import { StickyHeader } from "./StickyHeader"

const NavLink = ({ item, children }: { item: NavItem; children: React.ReactNode }) => (
  <Link
    href={item.href}
    target={item.newTab ? "_blank" : "_self"}
    rel={item.newTab ? "noopener noreferrer" : undefined}
  >
    {children}
  </Link>
)

export async function Header() {
  const payload = await getPayload({ config: configPromise })

  const headerData = await payload.findGlobal({
    slug: "header",
    depth: 1,
  })

  const { logo, links, cta } = headerData

  const logoData =
    logo && isMediaObject(logo) && logo.url
      ? { url: logo.url, alt: logo.alt || "Med.Vet. Logo" }
      : null

  const navItems: NavItem[] = (links || [])
    .map((item, index) => {
      const href = item.linkType === "custom" ? item.url : getHref(item.destination)
      if (!href) return null
      return {
        id: item.id || `nav-${index}`,
        label: item.label,
        href,
        newTab: item.newTab ?? null,
      }
    })
    .filter((item): item is NavItem => item !== null)

  const ctaHref = cta?.linkType === "custom" ? cta?.url : getHref(cta?.destination)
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
            {logoData && (
              <Link href="/">
                <Image src={logoData.url} alt={logoData.alt} width={180} height={60} priority />
              </Link>
            )}
          </div>

          <div className="header__nav">
            <nav>
              <ul>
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

            <MobileMenu navItems={navItems} cta={ctaItem} />
          </div>
        </div>
      </header>
    </StickyHeader>
  )
}
