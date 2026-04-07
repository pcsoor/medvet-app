import configPromise from "@payload-config"
import { NextResponse } from "next/server"
import { getPayload } from "payload"

export async function POST() {
  try {
    const payload = await getPayload({ config: configPromise })

    const contact = await payload.findGlobal({
      slug: "contact",
    })

    const currentClicks = contact.developerLinkClicks || 0

    await payload.updateGlobal({
      slug: "contact",
      data: {
        developerLinkClicks: currentClicks + 1,
      },
    })

    return NextResponse.json({ success: true, clicks: currentClicks + 1 })
  } catch (error) {
    console.error("Error tracking developer click:", error)
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
