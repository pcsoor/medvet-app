import { notFound } from "next/navigation"
import { getPayload } from "payload"

import configPromise from "@payload-config"
import { RenderHero } from "@/heros/RenderHero"
import { FaqItem } from "@/components/FaqItem"
import { FaqSection } from "@/components/blocks/FaqSection"
import { ProcessesSection } from "@/components/blocks/ProcessesSection"

type ServicePageProps = {
  params: Promise<{ slug: string }>
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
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
  })

  const service = result.docs[0]

  if (!service) return notFound()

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
              <p>Hétfő - Péntek: 8:00 - 18:00</p>
              <p>Szombat: 9:00 - 14:00</p>
              <p>Vasárnap: Zárva</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
