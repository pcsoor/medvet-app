'use client'

import * as Accordion from '@radix-ui/react-accordion'
import { ChevronDown } from 'lucide-react'

type FAQ = {
  question?: string | null
  answer?: string | null
  id?: string | null
}

type FaqSectionProps = {
  sectionLabel?: string | null
  faqs?: FAQ[] | null
}

export function FaqSection({ sectionLabel, faqs }: Readonly<FaqSectionProps>) {
  if (!faqs || faqs.length === 0) return null

  return (
    <div className="faq">
      <h3 className="faq__title">{sectionLabel}</h3>
      <Accordion.Root
        type="single"
        defaultValue="item-0"
        collapsible
        className="faq__list"
      >
        {faqs.map((item, index) => (
          <Accordion.Item
            key={item.id || index}
            value={`item-${index}`}
            className="faq__item"
          >
            <Accordion.Trigger className="faq__question">
              <span>{item.question}</span>
              <div className="faq__icon-wrapper">
                <ChevronDown className="faq__icon" />
              </div>
            </Accordion.Trigger>
            <Accordion.Content className="faq__answer-wrapper">
              <p className="faq__answer">{item.answer}</p>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </div>
  )
}