import { notFound } from "next/navigation"
import { getPayload } from "payload"

import { ImageMedia } from "@/components/Media/ImageMedia"
import configPromise from "@payload-config"

type DoctorsPageProps = {
  params: Promise<{ slug: string }>
}

export default async function DoctorPage({ params }: DoctorsPageProps) {
  const { slug } = await params
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: "doctors",
    depth: 2,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  const doctor = result.docs[0]

  if (!doctor) return notFound()

  return (
    <>
      <div className="container">
        <div className="header-section">
          <div className="header-section__image">
            <ImageMedia resource={doctor.photo} alt={doctor.fullName} fill />
          </div>
          <div className="header-section__content">
            <h2 className="header-section__title">{doctor.fullName}</h2>
            <p className="header-section__subtitle">{doctor.position}</p>
          </div>
        </div>
      </div>
    </>
  )
}
