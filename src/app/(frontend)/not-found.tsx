import Link from "next/link"

export default function NotFound() {
  return (
    <div className="container error-page">
      <h1 className="error-page__title">Az oldal nem található</h1>
      <p className="error-page__message">A keresett oldal nem létezik vagy áthelyezésre került.</p>
      <Link href="/" className="btn btn__default btn__md">
        Vissza a főoldalra
      </Link>
    </div>
  )
}
