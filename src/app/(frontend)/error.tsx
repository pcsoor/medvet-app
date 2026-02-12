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
    <div className="container" style={{ textAlign: "center", padding: "6rem 1rem" }}>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "1rem", color: "#19364d" }}>
        Hiba történt
      </h1>
      <p
        style={{
          color: "#607e96",
          marginBottom: "2rem",
          maxWidth: "480px",
          margin: "0 auto 2rem",
        }}
      >
        Sajnáljuk, váratlan hiba történt az oldal betöltése közben. Kérjük, próbálja újra.
      </p>
      <button onClick={reset} className="btn btn__default btn__md">
        Újrapróbálás
      </button>
    </div>
  )
}
