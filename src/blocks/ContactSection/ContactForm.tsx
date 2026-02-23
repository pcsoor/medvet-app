"use client"

import { FormEvent, useState } from "react"

import { Button } from "@/components/ui/Button"

type FormStatus = "idle" | "submitting" | "success" | "error"

interface FormData {
  name: string
  email: string
  phone: string
  subject: string
  message: string
}

export function ContactForm() {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  })
  const [status, setStatus] = useState<FormStatus>("idle")
  const [errorMessage, setErrorMessage] = useState("")

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus("submitting")
    setErrorMessage("")

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (!res.ok) {
        setStatus("error")
        setErrorMessage(data.error || "Hiba történt az üzenet küldése közben.")
        return
      }

      setStatus("success")
      setFormData({ name: "", email: "", phone: "", subject: "", message: "" })
    } catch {
      setStatus("error")
      setErrorMessage("Hiba történt az üzenet küldése közben.")
    }
  }

  if (status === "success") {
    return (
      <div className="contact-form__success">
        <p>Köszönjük megkeresését! Hamarosan felvesszük Önnel a kapcsolatot.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="contact-form">
      <div className="contact-form__row">
        <div className="contact-form__field">
          <label htmlFor="contact-name" className="contact-form__label">
            Név <span className="contact-form__required">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            value={formData.name}
            onChange={handleChange}
            className="contact-form__input"
          />
        </div>

        <div className="contact-form__field">
          <label htmlFor="contact-email" className="contact-form__label">
            Email <span className="contact-form__required">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleChange}
            className="contact-form__input"
          />
        </div>
      </div>

      <div className="contact-form__row">
        <div className="contact-form__field">
          <label htmlFor="contact-phone" className="contact-form__label">
            Telefonszám
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            className="contact-form__input"
          />
        </div>

        <div className="contact-form__field">
          <label htmlFor="contact-subject" className="contact-form__label">
            Tárgy <span className="contact-form__required">*</span>
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            required
            value={formData.subject}
            onChange={handleChange}
            className="contact-form__input"
          />
        </div>
      </div>

      <div className="contact-form__field">
        <label htmlFor="contact-message" className="contact-form__label">
          Üzenet <span className="contact-form__required">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          value={formData.message}
          onChange={handleChange}
          className="contact-form__input contact-form__textarea"
        />
      </div>

      {status === "error" && <p className="contact-form__error">{errorMessage}</p>}

      <Button type="submit" disabled={status === "submitting"} size="lg">
        {status === "submitting" ? "Küldés..." : "Üzenet küldése"}
      </Button>
    </form>
  )
}
