import configPromise from "@payload-config"
import { getLocale } from "next-intl/server"
import { DataFromCollectionSlug, getPayload, TypedLocale } from "payload"

import type { Page, SiteLabel } from "@/payload-types"

import { BlogCard } from "@/components/features/blog/BlogCard"
import { DoctorCard } from "@/components/features/doctors/DoctorCard"
import { ServiceCard } from "@/components/features/services/ServiceCard"
import { StaggeredChildren } from "@/components/ui/animations/StaggeredChildren"
import { SectionHeading } from "@/components/ui/SectionHeading"
import { getCachedGlobal } from "@/lib/getCachedGlobal"

type ListBlockProps = Extract<NonNullable<Page["layout"]>[number], { blockType: "list" }>

export const ListBlock = async ({ heading, subheading, collectionToDisplay }: ListBlockProps) => {
  const locale = (await getLocale()) as TypedLocale
  const payload = await getPayload({ config: configPromise })

  const siteLabels = (await getCachedGlobal({ slug: "site-labels", locale })) as SiteLabel

  const { docs } = await payload.find({
    collection: collectionToDisplay as "services" | "doctors" | "posts",
    locale,
    sort:
      collectionToDisplay === "services"
        ? "sortOrder"
        : collectionToDisplay === "posts"
          ? "-publishedAt"
          : undefined,
    where:
      collectionToDisplay === "services" || collectionToDisplay === "posts"
        ? {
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
          }
        : {},
  })

  if (collectionToDisplay === "posts" && docs.length === 0) {
    return (
      <section className={`lists lists--${collectionToDisplay}`} id={collectionToDisplay || ""}>
        <div className="container">
          {heading && <SectionHeading heading={heading} subheading={subheading} />}
          <p className="lists__empty">
            {siteLabels.postsEmptyState ?? "Jelenleg nincsenek bejegyzések."}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className={`lists lists--${collectionToDisplay}`} id={collectionToDisplay || ""}>
      <div className="container">
        {heading && <SectionHeading heading={heading} subheading={subheading} />}

        <StaggeredChildren
          className="lists__cards"
          animationId={collectionToDisplay ?? "default-list"}
        >
          {docs.map((doc: DataFromCollectionSlug<"doctors" | "services" | "posts">) => {
            if (collectionToDisplay === "doctors") {
              return (
                <DoctorCard
                  key={doc.id}
                  doc={doc as DataFromCollectionSlug<"doctors">}
                  readMoreLabel={siteLabels.doctorCardReadMore ?? undefined}
                />
              )
            }

            if (collectionToDisplay === "services") {
              return <ServiceCard key={doc.id} {...(doc as DataFromCollectionSlug<"services">)} />
            }

            if (collectionToDisplay === "posts") {
              return (
                <BlogCard
                  key={doc.id}
                  {...(doc as DataFromCollectionSlug<"posts">)}
                  readMoreLabel={siteLabels.blogCardReadMore ?? undefined}
                />
              )
            }

            return null
          })}
        </StaggeredChildren>
      </div>
    </section>
  )
}
