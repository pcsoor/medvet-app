"use client"

import { RichText } from "@payloadcms/richtext-lexical/react"
import * as Accordion from "@radix-ui/react-accordion"
import { ChevronDown } from "lucide-react"

import type { Page } from "@/payload-types"

import { richTextConverters } from "@/utilities/richTextConverters"

type AccordionBlockProps = Extract<NonNullable<Page["layout"]>[number], { blockType: "accordion" }>

export function AccordionBlockComponent({ collapsedByDefault, items }: AccordionBlockProps) {
  if (!items || items.length === 0) return null

  return (
    <section className="accordion-block container">
      <Accordion.Root
        type="single"
        defaultValue={collapsedByDefault ? undefined : "item-0"}
        collapsible
        className="accordion-block__list"
      >
        {items.map((item, index) => (
          <Accordion.Item
            key={item.id || index}
            value={`item-${index}`}
            className="accordion-block__item"
          >
            <Accordion.Header asChild>
              <h3>
                <Accordion.Trigger className="accordion-block__trigger">
                  <span>{item.title}</span>
                  <div className="accordion-block__icon-wrapper">
                    <ChevronDown className="accordion-block__icon" />
                  </div>
                </Accordion.Trigger>
              </h3>
            </Accordion.Header>
            <Accordion.Content className="accordion-block__content-wrapper">
              {item.content && typeof item.content === "object" && (
                <div className="accordion-block__content rich-text">
                  <RichText data={item.content} converters={richTextConverters} />
                </div>
              )}
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  )
}
