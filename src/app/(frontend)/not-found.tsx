import Link from "next/link"

export default function NotFound() {
  return (
    <div className="container" style={{ textAlign: "center", padding: "6rem 1rem" }}>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "1rem", color: "#19364d" }}>
        Az oldal nem található
      </h1>
      <p
        style={{
          color: "#607e96",
          marginBottom: "2rem",
          maxWidth: "480px",
          margin: "0 auto 2rem",
        }}
      >
        A keresett oldal nem létezik vagy áthelyezésre került.
      </p>
      <Link href="/" className="btn btn__default btn__md">
        Vissza a főoldalra
      </Link>
    </div>
  )
}
