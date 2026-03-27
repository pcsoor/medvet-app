import { Poppins, Inter, DM_Sans, IBM_Plex_Mono } from "next/font/google"
import { getPayload } from "payload"
import React from "react"

import "@/styles/theme.css"
import "@/styles/main.scss"
import { Footer } from "@/payload/globals/Footer/Component"
import { Header } from "@/payload/globals/Header/Component"
import { TopBar } from "@/payload/globals/TopBar/Component"
import configPromise from "@payload-config"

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
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
})

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
})

export async function generateMetadata() {
  const payload = await getPayload({ config: configPromise })
  const contact = await payload.findGlobal({ slug: "contact" })

  return {
    description: contact.companyName || "Med.Vet. Állatorvosi Rendelő",
    title: contact.companyName || "Med.Vet. Állatorvosi Rendelő",
  }
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html
      lang="en"
      className={`${poppins.variable} ${inter.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
    >
      <body>
        <TopBar />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
