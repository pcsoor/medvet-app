import configPromise from "@payload-config"
import { Metadata } from "next"
import { Poppins, Inter, DM_Sans, IBM_Plex_Mono } from "next/font/google"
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
import { assertLocale } from "@/i18n/assertLocale"
import localization from "@/i18n/localization"
import { Locale, routing } from "@/i18n/routing"
import { getCachedGlobal } from "@/lib/getCachedGlobal"
import { QueryProvider } from "@/providers/QueryProviders"
import { getServerSideURL } from "@/utilities/getURL"
import { buildDefaultDescription, buildDefaultTitle, toSeoLocale } from "@/utilities/localSeo"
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
  assertLocale(locale)
  const contact = await getCachedGlobal({
    slug: "contact",
    locale: locale as TypedLocale,
  })

  const companyName = contact.companyName || "Med.Vet. Állatorvosi Rendelő"
  const seoLocale = toSeoLocale(locale)

  // Fallback for pages that don't set their own metadata.
  return {
    metadataBase: new URL(getServerSideURL()),
    description: buildDefaultDescription(companyName, seoLocale),
    title: buildDefaultTitle({ kind: "home", companyName, locale: seoLocale }),
  }
}

export default async function RootLayout(props: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { children, params } = props
  const { locale } = await params
  assertLocale(locale)
  const validLocale = locale as Locale
  const currentLocale = localization.locales.find((location) => location.code === validLocale)
  const direction = currentLocale?.rtl ? "rtl" : "ltr"

  setRequestLocale(validLocale)
  const messages = await getMessages()

  const payload = await getPayload({ config: configPromise })
  const [contact, businessHours, topBar, reviewsResult] = await Promise.all([
    getCachedGlobal({ slug: "contact", locale: validLocale as TypedLocale }),
    getCachedGlobal({ slug: "business-hours", locale: validLocale as TypedLocale }),
    getCachedGlobal({ slug: "top-bar", locale: validLocale as TypedLocale }),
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
    extraSameAs: [topBar.socialLink?.url],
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
