import configPromise from "@payload-config"
import { RichText } from "@payloadcms/richtext-lexical/react"
import { notFound } from "next/navigation"
import { getPayload, TypedLocale } from "payload"

import { BusinessHoursCard } from "@/components/features/business-hours/BusinessHoursCard"
import { FaqSection } from "@/components/features/faq/FaqSection"
import { ProcessesSection } from "@/components/features/process/ProcessesSection"
import { SetAlternateLocales } from "@/contexts/AlternateLocales"
import localization from "@/i18n/localization"
import { richTextConverters } from "@/utilities/richTextConverters"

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

  const alternates: Record<string, string> = {}
  const otherLocales = localization.locales.map((l) => l.code).filter((l) => l !== locale)
  for (const otherLocale of otherLocales) {
    const alt = await payload.findByID({
      collection: "services",
      id: service.id,
      locale: otherLocale as TypedLocale,
      select: { slug: true },
    })
    if (alt?.slug) {
      alternates[otherLocale] = `/szolgaltatasok/${alt.slug}`
    }
  }

  return (
    <>
      <SetAlternateLocales alternates={alternates} />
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
