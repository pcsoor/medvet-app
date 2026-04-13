"use client"

import { useState } from "react"

type FaqItemProps = {
  question?: string | null
  answer?: string | null
}

export function FaqItem({ question, answer }: FaqItemProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleClick = () => {
    setIsOpen((prev) => !prev)
  }

  if (!question) return null

  return (
    <div className={`faq ${isOpen ? "faq--open" : ""}`} onClick={handleClick}>
      <div className="faq__header">
        <div className="faq__question">
          <span>{question}</span>
        </div>
        <span className="faq__icon" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5 7.5L10 12.5L15 7.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      <div className="faq__answer-wrapper">{answer && <p className="faq__answer">{answer}</p>}</div>
    </div>
  )
}
