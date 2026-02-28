import Link from "next/link"
import { getPayload } from "payload"

import configPromise from "@payload-config"

import type { SiteLabel } from "@/payload-types"

export default async function NotFound() {
  const payload = await getPayload({ config: configPromise })
  const siteLabels = (await payload.findGlobal({ slug: "site-labels" })) as SiteLabel

  return (
    <div className="container error-page">
      <h1 className="error-page__title">{siteLabels.notFoundTitle ?? "Az oldal nem található"}</h1>
      <p className="error-page__message">
        {siteLabels.notFoundMessage ?? "A keresett oldal nem létezik vagy áthelyezésre került."}
      </p>
      <Link href="/" className="btn btn__default btn__md">
        {siteLabels.notFoundButton ?? "Vissza a főoldalra"}
      </Link>
    </div>
  )
}
