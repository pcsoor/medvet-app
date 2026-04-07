"use client"

import { RichText } from "@payloadcms/richtext-lexical/react"
import * as Accordion from "@radix-ui/react-accordion"
import { ChevronDown } from "lucide-react"

import type { Service } from "@/payload-types"

import { richTextConverters } from "@/utilities/richTextConverters"

type FaqQuestion = NonNullable<NonNullable<Service["faqSection"]>["questions"]>[number]

type FaqSectionProps = {
  sectionLabel?: string | null
  faqs?: FaqQuestion[] | null
}

export function FaqSection({ sectionLabel, faqs }: Readonly<FaqSectionProps>) {
  if (!faqs || faqs.length === 0) return null

  return (
    <div className="faq">
      <h3 className="faq__title">{sectionLabel}</h3>
      <Accordion.Root type="single" defaultValue="item-0" collapsible className="faq__list">
        {faqs.map((item, index) => (
          <Accordion.Item key={item.id || index} value={`item-${index}`} className="faq__item">
            <Accordion.Trigger className="faq__question">
              <span>{item.question}</span>
              <div className="faq__icon-wrapper">
                <ChevronDown className="faq__icon" />
              </div>
            </Accordion.Trigger>
            <Accordion.Content className="faq__answer-wrapper">
              {item.answer && typeof item.answer === "object" && (
                <div className="faq__answer rich-text">
                  <RichText data={item.answer} converters={richTextConverters} />
                </div>
              )}
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </div>
  )
}
