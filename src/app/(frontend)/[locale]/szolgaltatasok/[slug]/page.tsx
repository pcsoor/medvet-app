import { RichText } from "@payloadcms/richtext-lexical/react"
import { notFound } from "next/navigation"
import { getPayload, TypedLocale } from "payload"

import { BusinessHoursCard } from "@/components/features/business-hours/BusinessHoursCard"
import { FaqSection } from "@/components/features/faq/FaqSection"
import { ProcessesSection } from "@/components/features/process/ProcessesSection"
import { richTextConverters } from "@/utilities/richTextConverters"
import configPromise from "@payload-config"

type ServicePageProps = {
  params: Promise<{ slug: string; locale: TypedLocale }>
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug, locale } = await params
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: "services",
    depth: 2,
    locale,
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
      <div className="service-page-header">
        <div className="container">
          <h1 className="service-page-header__title">{service.title}</h1>
        </div>
      </div>
      <div className="service-content">
        <div className="container">
          <div className="left-col">
            {service.descriptionSection?.longDescription?.root && (
              <div className="about-section">
                <h3 className="service-content__heading">
                  {service.descriptionSection.sectionLabel}
                </h3>
                <div className="section-card rich-text">
                  <RichText
                    data={service.descriptionSection.longDescription}
                    converters={richTextConverters}
                  />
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
            <BusinessHoursCard />
          </div>
        </div>
      </div>
    </>
  )
}
