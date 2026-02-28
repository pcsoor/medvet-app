import { Check } from "lucide-react"
import { getPayload } from "payload"

import configPromise from "@payload-config"

import type { PriceList } from "@/payload-types"

type PriceGroup = NonNullable<PriceList["groups"]>[number]
type PriceItem = NonNullable<PriceGroup["items"]>[number]

export const PriceListBlock = async () => {
  const payload = await getPayload({ config: configPromise })

  const priceList = await payload.findGlobal({
    slug: "price-list",
  })

  const groups = priceList.groups

  if (!groups || groups.length === 0) return null

  return (
    <section className="price-list">
      <div className="container">
        <div className="price-list__grid">
          {groups.map((group: PriceGroup, groupIndex: number) => (
            <div key={group.id || groupIndex} className="price-list__card">
              <div className="price-list__card-header">
                <h3 className="price-list__group-name">{group.groupName}</h3>
                {group.groupDescription && (
                  <p className="price-list__group-description">{group.groupDescription}</p>
                )}
              </div>
              <div className="price-list__card-body">
                {group.items &&
                  group.items.map((item: PriceItem, itemIndex: number) => (
                    <div key={item.id || itemIndex} className="price-list__item">
                      <div className="price-list__item-icon">
                        <Check size={14} strokeWidth={2.5} />
                      </div>
                      <div className="price-list__item-details">
                        <span className="price-list__item-name">{item.name}</span>
                        {item.note && <span className="price-list__item-note">{item.note}</span>}
                      </div>
                      <span className="price-list__item-price">{item.price}</span>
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
