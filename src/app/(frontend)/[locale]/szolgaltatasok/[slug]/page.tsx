import configPromise from "@payload-config"
import { RichText } from "@payloadcms/richtext-lexical/react"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import { getPayload, TypedLocale } from "payload"

import { BusinessHoursCard } from "@/components/features/business-hours/BusinessHoursCard"
import { FaqSection } from "@/components/features/faq/FaqSection"
import { ProcessesSection } from "@/components/features/process/ProcessesSection"
import { JsonLd } from "@/components/seo/JsonLd"
import { SetAlternateLocales } from "@/contexts/AlternateLocales"
import { assertLocale } from "@/i18n/assertLocale"
import localization from "@/i18n/localization"
import { permanentRedirect } from "@/i18n/routing"
import { findMovedSlug } from "@/lib/findMovedSlug"
import { getCachedGlobal } from "@/lib/getCachedGlobal"
import { getDocAlternates } from "@/lib/getDocAlternates"
import { generateMeta } from "@/utilities/generateMeta"
import { getServerSideURL } from "@/utilities/getURL"
import { richTextConverters } from "@/utilities/richTextConverters"
import { buildFaqPageLd, buildMedicalProcedureLd } from "@/utilities/structuredData"

type ServicePageProps = {
  params: Promise<{ slug: string; locale: TypedLocale }>
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug, locale } = await params
  assertLocale(locale)

  const service = await queryServiceBySlug({ slug, locale })

  if (!service) {
    // The slug may have been renamed in the admin: send old links to the new URL.
    const newSlug = await findMovedSlug({ collection: "services", slug, locale, onlyVisible: true })
    if (newSlug) {
      permanentRedirect({
        href: { pathname: "/szolgaltatasok/[slug]", params: { slug: newSlug } },
        locale,
      })
    }
    return notFound()
  }

  const contact = await getCachedGlobal({ slug: "contact", locale })

  const procedureLd = buildMedicalProcedureLd({
    service,
    locale: locale as "hu" | "en",
    defaultLocale: localization.defaultLocale as "hu" | "en",
    siteUrl: getServerSideURL(),
    orgName: contact.companyName,
  })
  const faqLd = service.faqSection?.questions
    ? buildFaqPageLd({ questions: service.faqSection.questions })
    : null

  const alternates = await getDocAlternates({
    collection: "services",
    id: service.id,
    currentLocale: locale,
    pathname: "/szolgaltatasok/[slug]",
  })

  return (
    <>
      <JsonLd id="ld-procedure" data={procedureLd} />
      {faqLd && <JsonLd id="ld-faq" data={faqLd} />}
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

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug, locale } = await params
  assertLocale(locale)
  const service = await queryServiceBySlug({ slug, locale })

  return generateMeta({ doc: service, locale, kind: "service" })
}

export async function queryServiceBySlug({ slug, locale }: { slug: string; locale: string }) {
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: "services",
    depth: 2,
    locale: locale as TypedLocale,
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

  return result.docs[0] || null
}
