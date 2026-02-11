import { Poppins, Inter } from "next/font/google"
import React from "react"

import "@/styles/theme.css"
import "@/styles/main.scss"
import { Footer } from "@/globals/Footer/Component"
import { Header } from "@/globals/Header/Component"
import { TopBar } from "@/globals/TopBar/Component"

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

export const metadata = {
  description: "A blank template using Payload in a Next.js app.",
  title: "Med.Vet. Állatklinika",
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable}`}>
      <body>
        <TopBar />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
