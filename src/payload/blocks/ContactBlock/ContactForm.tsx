"use client"

import { CheckCircle, Loader2, Mail, MessageSquare, Phone, Send, User } from "lucide-react"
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

interface ContactFormLabels {
  nameLabel: string
  namePlaceholder: string
  emailLabel: string
  emailPlaceholder: string
  phoneLabel: string
  phonePlaceholder: string
  subjectLabel: string
  subjectPlaceholder: string
  messageLabel: string
  messagePlaceholder: string
  submitButton: string
  submittingButton: string
  errorMessage: string
}

interface ContactFormProps {
  successMessage: string
  labels: ContactFormLabels
}

export type { ContactFormLabels }

export function ContactForm({ successMessage, labels }: ContactFormProps) {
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
        setErrorMessage(data.error || labels.errorMessage)
        return
      }

      setStatus("success")
      setFormData({ name: "", email: "", phone: "", subject: "", message: "" })
    } catch {
      setStatus("error")
      setErrorMessage(labels.errorMessage)
    }
  }

  if (status === "success") {
    return (
      <div className="contact-form__success">
        <CheckCircle size={28} className="contact-form__success-icon" />
        <p>{successMessage}</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="contact-form">
      <div className="contact-form__row">
        <div className="contact-form__field">
          <label htmlFor="contact-name" className="contact-form__label">
            {labels.nameLabel} <span className="contact-form__required">*</span>
          </label>
          <div className="contact-form__input-wrapper">
            <User size={16} className="contact-form__input-icon" />
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              placeholder={labels.namePlaceholder}
              value={formData.name}
              onChange={handleChange}
              className="contact-form__input contact-form__input--with-icon"
            />
          </div>
        </div>

        <div className="contact-form__field">
          <label htmlFor="contact-email" className="contact-form__label">
            {labels.emailLabel} <span className="contact-form__required">*</span>
          </label>
          <div className="contact-form__input-wrapper">
            <Mail size={16} className="contact-form__input-icon" />
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              placeholder={labels.emailPlaceholder}
              value={formData.email}
              onChange={handleChange}
              className="contact-form__input contact-form__input--with-icon"
            />
          </div>
        </div>
      </div>

      <div className="contact-form__row">
        <div className="contact-form__field">
          <label htmlFor="contact-phone" className="contact-form__label">
            {labels.phoneLabel}
          </label>
          <div className="contact-form__input-wrapper">
            <Phone size={16} className="contact-form__input-icon" />
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              placeholder={labels.phonePlaceholder}
              value={formData.phone}
              onChange={handleChange}
              className="contact-form__input contact-form__input--with-icon"
            />
          </div>
        </div>

        <div className="contact-form__field">
          <label htmlFor="contact-subject" className="contact-form__label">
            {labels.subjectLabel} <span className="contact-form__required">*</span>
          </label>
          <div className="contact-form__input-wrapper">
            <MessageSquare size={16} className="contact-form__input-icon" />
            <input
              id="contact-subject"
              name="subject"
              type="text"
              required
              placeholder={labels.subjectPlaceholder}
              value={formData.subject}
              onChange={handleChange}
              className="contact-form__input contact-form__input--with-icon"
            />
          </div>
        </div>
      </div>

      <div className="contact-form__field">
        <label htmlFor="contact-message" className="contact-form__label">
          {labels.messageLabel} <span className="contact-form__required">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          placeholder={labels.messagePlaceholder}
          value={formData.message}
          onChange={handleChange}
          className="contact-form__input contact-form__textarea"
        />
      </div>

      {status === "error" && <p className="contact-form__error">{errorMessage}</p>}

      <Button
        type="submit"
        disabled={status === "submitting"}
        size="lg"
        iconRight={
          status === "submitting" ? (
            <Loader2 size={18} className="contact-form__spinner" />
          ) : (
            <Send size={16} />
          )
        }
      >
        {status === "submitting" ? labels.submittingButton : labels.submitButton}
      </Button>
    </form>
  )
}
