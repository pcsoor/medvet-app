import configPromise from "@payload-config"
import { Metadata } from "next"
import { Poppins, Inter, DM_Sans, IBM_Plex_Mono } from "next/font/google"
import { notFound } from "next/navigation"
import { NextIntlClientProvider } from "next-intl"
import { getMessages, setRequestLocale } from "next-intl/server"
import { getPayload, TypedLocale } from "payload"
import React, { Suspense } from "react"

import { PostHogPageView } from "@/components/analytics/PostHogPageView"
import { PostHogProvider } from "@/components/analytics/PostHogProvider"
import "@/styles/theme.css"
import "@/styles/main.scss"
import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"
import { TopBar } from "@/components/layout/TopBar"
import { JsonLd } from "@/components/seo/JsonLd"
import localization from "@/i18n/localization"
import { Locale, routing } from "@/i18n/routing"
import { QueryProvider } from "@/providers/QueryProviders"
import { getServerSideURL } from "@/utilities/getURL"
import { buildVeterinaryCareLd } from "@/utilities/structuredData"

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
})

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "900"],
  variable: "--font-dm-sans",
  display: "swap",
})

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
})

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await props.params
  const payload = await getPayload({ config: configPromise })
  const contact = await payload.findGlobal({
    slug: "contact",
    locale: locale as TypedLocale,
  })

  return {
    metadataBase: new URL(getServerSideURL()),
    description: contact.companyName || "Med.Vet. Állatorvosi Rendelő",
    title: contact.companyName || "Med.Vet. Állatorvosi Rendelő",
  }
}

export default async function RootLayout(props: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { children, params } = props
  const { locale } = await params
  const validLocale = locale as Locale
  const currentLocale = localization.locales.find((location) => location.code === validLocale)
  const direction = currentLocale?.rtl ? "rtl" : "ltr"

  if (!routing.locales.includes(validLocale)) {
    notFound()
  }

  setRequestLocale(validLocale)
  const messages = await getMessages()

  const payload = await getPayload({ config: configPromise })
  const [contact, businessHours, reviewsResult] = await Promise.all([
    payload.findGlobal({ slug: "contact", locale: validLocale as TypedLocale }),
    payload.findGlobal({ slug: "business-hours", locale: validLocale as TypedLocale }),
    payload.find({
      collection: "reviews",
      locale: validLocale as TypedLocale,
      depth: 0,
      limit: 100,
      where: { isVisible: { not_equals: false } },
    }),
  ])

  const orgLd = buildVeterinaryCareLd({
    contact,
    businessHours,
    reviews: reviewsResult.docs,
    locale: validLocale as "hu" | "en",
    defaultLocale: localization.defaultLocale as "hu" | "en",
    siteUrl: getServerSideURL(),
  })

  return (
    <html
      lang={validLocale}
      className={`${poppins.variable} ${inter.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
      dir={direction}
    >
      <body>
        <JsonLd id="ld-organization" data={orgLd} />
        <PostHogProvider>
          <Suspense>
            <PostHogPageView />
          </Suspense>
          <NextIntlClientProvider messages={messages}>
            <QueryProvider>
              <TopBar />
              <Header />
              <main>{children}</main>
              <Footer />
            </QueryProvider>
          </NextIntlClientProvider>
        </PostHogProvider>
      </body>
    </html>
  )
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}
