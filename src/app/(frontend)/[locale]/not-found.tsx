"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"

export default function NotFound() {
  const t = useTranslations()

  return (
    <div className="container error-page">
      <h1 className="error-page__title">{t("page-not-found-title")}</h1>
      <p className="error-page__message">{t("page-not-found-message")}</p>
      <Link href="/" className="btn btn__default btn__md">
        {t("go-home")}
      </Link>
    </div>
  )
}
