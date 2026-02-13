import { notFound } from "next/navigation"
import { getPayload } from "payload"

import { FaqSection } from "@/components/blocks/FaqSection"
import { ProcessesSection } from "@/components/blocks/ProcessesSection"
import { RenderHero } from "@/heros/RenderHero"
import {
  mergeBusinessHours,
  translateDayRange,
  type MergedHoursEntry,
} from "@/lib/hours"
import configPromise from "@payload-config"

import type { BusinessHour } from "@/payload-types"

function HoursRow({ entry }: { entry: MergedHoursEntry }) {
  const dayLabel = translateDayRange(entry.days)

  if (entry.closed) {
    return (
      <div className="info-block__hours-row">
        <span className="info-block__hours-day">{dayLabel}</span>
        <span className="info-block__hours-time">Zárva</span>
      </div>
    )
  }

  if (entry.slots.length === 0) {
    return (
      <div className="info-block__hours-row">
        <span className="info-block__hours-day">{dayLabel}</span>
        <span className="info-block__hours-time">-</span>
      </div>
    )
  }

  return (
    <div className="info-block__hours-entry">
      {entry.slots.map((slot, index) => (
        <div key={slot.id || index} className="info-block__hours-row">
          {index === 0 && <span className="info-block__hours-day">{dayLabel}</span>}
          {index > 0 && <span className="info-block__hours-day" />}
          <span className="info-block__hours-time">
            {slot.openingTime} - {slot.closingTime}
          </span>
        </div>
      ))}
    </div>
  )
}

type ServicePageProps = {
  params: Promise<{ slug: string }>
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params
  const payload = await getPayload({ config: configPromise })

  const [result, businessHoursData] = await Promise.all([
    payload.find({
      collection: "services",
      depth: 2,
      where: {
        slug: {
          equals: slug,
        },
        or: [
          {
            isVisible: {
              equals: true,
            },
          },
          {
            isVisible: {
              exists: false,
            },
          },
        ],
      },
    }),
    payload.findGlobal({ slug: "business-hours", depth: 1 }) as Promise<BusinessHour>,
  ])

  const service = result.docs[0]

  if (!service) return notFound()

  const mergedHours = mergeBusinessHours(businessHoursData)

  return (
    <>
      <RenderHero {...service.hero} />
      <div className="service-content bg-light-2">
        <div className="container">
          <div className="left-col h-[2000px]">
            {service.descriptionSection && service.descriptionSection.longDescription && (
              <div className="about-section">
                <h3 className="section-label">{service.descriptionSection.sectionLabel}</h3>
                <div className="section-card">
                  <p className="about-section__content">
                    {service.descriptionSection.longDescription}
                  </p>
                </div>
              </div>
            )}

            {service.processSection &&
              service.processSection.steps &&
              service.processSection.steps?.length > 0 && (
                <ProcessesSection
                  sectionLabel={service.processSection.sectionLabel}
                  processes={service.processSection.steps}
                />
              )}

            {service.faqSection &&
              service.faqSection.questions &&
              service.faqSection.questions?.length > 0 && (
                <FaqSection
                  sectionLabel={service.faqSection.sectionLabel}
                  faqs={service.faqSection.questions}
                />
              )}
          </div>

          <div className="right-col">
            <div className="info-block">
              <h3>Nyitvatartás</h3>
              <div className="info-block__hours">
                {mergedHours.map((entry, index) => (
                  <HoursRow key={index} entry={entry} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
