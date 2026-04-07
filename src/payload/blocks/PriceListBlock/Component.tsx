import configPromise from "@payload-config"
import { getLocale } from "next-intl/server"
import { getPayload, TypedLocale } from "payload"

import type { PriceList } from "@/payload-types"

import { Media } from "@/components/media"

type PriceGroup = NonNullable<PriceList["groups"]>[number]
type PriceItem = NonNullable<PriceGroup["items"]>[number]

function formatThousands(raw: string): string {
  const digits = raw.replace(/\s/g, "")
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0")
}

function formatPrice(raw: string): string {
  const trimmed = raw.trim()

  if (!/\d/.test(trimmed)) return trimmed

  let suffix = "Ft"
  let body = trimmed

  const ftMatch = body.match(/\s*Ft(-\w+)?\s*$/)
  if (ftMatch) {
    suffix = "Ft" + (ftMatch[1] || "")
    body = body.slice(0, ftMatch.index)
  }

  const rangeParts = body.split(/\s*[-–]\s*/)
  if (rangeParts.length === 2 && rangeParts.every((p) => /^\d[\d\s]*$/.test(p.trim()))) {
    return `${formatThousands(rangeParts[0])} – ${formatThousands(rangeParts[1])} ${suffix}`
  }

  const numberOnly = body.replace(/\s/g, "")
  if (/^\d+$/.test(numberOnly)) {
    return `${formatThousands(numberOnly)} ${suffix}`
  }

  if (!trimmed.includes("Ft")) return `${trimmed} Ft`
  return trimmed
}

export const PriceListBlock = async () => {
  const locale = (await getLocale()) as TypedLocale
  const payload = await getPayload({ config: configPromise })

  const priceList = await payload.findGlobal({
    slug: "price-list",
    locale,
  })

  const groups = priceList.groups

  if (!groups || groups.length === 0) return null

  return (
    <section className="price-list">
      <div className="container">
        <div className="price-list__inner">
          {groups.map((group: PriceGroup, groupIndex: number) => (
            <div key={group.id || groupIndex} className="price-list__group">
              <div className="price-list__group-header">
                <div className="price-list__group-title-row">
                  {group.icon && typeof group.icon === "object" && (
                    <Media
                      resource={group.icon}
                      imgClassName="price-list__group-icon"
                      htmlElement={null}
                    />
                  )}
                  <h3 className="price-list__group-name">{group.groupName}</h3>
                  <div className="price-list__group-divider" />
                </div>
                {group.groupDescription && (
                  <p className="price-list__group-description">{group.groupDescription}</p>
                )}
              </div>
              <div className="price-list__table">
                {group.items &&
                  group.items.map((item: PriceItem, itemIndex: number) => (
                    <div key={item.id || itemIndex} className="price-list__item">
                      <div className="price-list__row">
                        <span className="price-list__service-name">{item.name}</span>
                        <span className="price-list__row-divider" />
                        <span className="price-list__price">{formatPrice(item.price)}</span>
                      </div>
                      {item.note && <span className="price-list__service-note">{item.note}</span>}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
