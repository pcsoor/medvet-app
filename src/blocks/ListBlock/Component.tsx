import { DataFromCollectionSlug, getPayload } from "payload"

import { StaggeredCards } from "@/components/animations/StaggeredCards"
import { SectionHeading } from "@/components/ui/SectionHeading"
import configPromise from "@payload-config"

import { BlogCard } from "./BlogCard"
import { DoctorCard } from "./DoctorCard"
import { ServiceCard } from "./ServiceCard"

import type { Page, SiteLabel } from "@/payload-types"

type ListBlockProps = Extract<NonNullable<Page["layout"]>[number], { blockType: "list" }> & {
  blockIndex?: number
}

export const ListBlock = async ({
  heading,
  subheading,
  collectionToDisplay,
  blockIndex = 0,
}: ListBlockProps) => {
  const payload = await getPayload({ config: configPromise })

  const siteLabels = (await payload.findGlobal({ slug: "site-labels" })) as SiteLabel

  const { docs } = await payload.find({
    collection: collectionToDisplay as "services" | "doctors" | "blog",
    sort:
      collectionToDisplay === "services"
        ? "sortOrder"
        : collectionToDisplay === "blog"
          ? "-publishedAt"
          : undefined,
    where:
      collectionToDisplay === "services" || collectionToDisplay === "blog"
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

  const isOdd = blockIndex % 2 === 1

  return (
    <section
      className={`lists lists--${collectionToDisplay} ${isOdd || collectionToDisplay == "blog" ? "" : "lists--gray"}`}
      id={collectionToDisplay || ""}
    >
      <div className="container">
        {heading && <SectionHeading heading={heading} subheading={subheading} />}

        <StaggeredCards className="lists__cards">
          {docs.map((doc: DataFromCollectionSlug<"doctors" | "services" | "blog">) => {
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

            if (collectionToDisplay === "blog") {
              return (
                <BlogCard
                  key={doc.id}
                  {...(doc as DataFromCollectionSlug<"blog">)}
                  readMoreLabel={siteLabels.blogCardReadMore ?? undefined}
                />
              )
            }

            return null
          })}
        </StaggeredCards>
      </div>
    </section>
  )
}
