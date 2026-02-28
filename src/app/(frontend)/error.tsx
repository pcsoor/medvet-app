"use client"

import { useEffect } from "react"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="container error-page">
      <h1 className="error-page__title">Hiba történt</h1>
      <p className="error-page__message">
        Sajnáljuk, váratlan hiba történt az oldal betöltése közben. Kérjük, próbálja újra.
      </p>
      <button onClick={reset} className="btn btn__default btn__md">
        Újrapróbálás
      </button>
    </div>
  )
}
