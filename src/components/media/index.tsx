import React, { Fragment, FunctionComponent } from "react"

import { ImageMedia, Props } from "./ImageMedia"

export const Media: FunctionComponent<Props> = (props: Props) => {
  const { className, htmlElement = "div" } = props

  const Tag = htmlElement || Fragment

  return (
    <Tag
      {...(htmlElement !== null
        ? {
            className,
          }
        : {})}
    >
      <ImageMedia {...props} />
    </Tag>
  )
}
