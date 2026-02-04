import { DataFromCollectionSlug, getPayload } from "payload"

import configPromise from "@payload-config"

import { SectionHeading } from "../../ui/SectionHeading"

import { DoctorCard } from "./DoctorCard"
import { ServiceCard } from "./ServiceCard"

import type { Page } from "@/payload-types"

type ListBlockProps = Extract<NonNullable<Page["layout"]>[number], { blockType: "list" }> & {
  blockIndex?: number
}

export const ListBlock = async ({
  heading,
  subheading,
  collectionToDisplay,
  limit,
  blockIndex = 0,
}: ListBlockProps) => {
  const payload = await getPayload({ config: configPromise })

  const { docs } = await payload.find({
    collection: collectionToDisplay as "services" | "doctors",
    sort: collectionToDisplay === "services" ? "sortOrder" : undefined,
    where:
      collectionToDisplay === "services"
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
      className={`lists lists--${collectionToDisplay} ${isOdd ? "" : "lists--gray"}`}
      id={collectionToDisplay || ""}
    >
      <div className="container">
        {heading && <SectionHeading heading={heading} subheading={subheading} />}

        <div className="lists__cards">
          {docs.map((doc: DataFromCollectionSlug<"doctors" | "services">) => {
            if (collectionToDisplay === "doctors") {
              return <DoctorCard key={doc.id} doc={doc as DataFromCollectionSlug<"doctors">} />
            }

            if (collectionToDisplay === "services") {
              return <ServiceCard key={doc.id} {...(doc as DataFromCollectionSlug<"services">)} />
            }

            return null
          })}
        </div>
      </div>
    </section>
  )
}
