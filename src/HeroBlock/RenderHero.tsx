import React, { FunctionComponent } from "react"

import { HighImpactHero } from "./HighImpact"
import { LowImpactHero } from "./LowImpact"

import type { Page, Service } from "@/payload-types"

type HeroProps = Page["hero"] | Service["hero"]

const heroes = {
  highImpact: HighImpactHero,
  lowImpact: LowImpactHero,
}

export const RenderHero: FunctionComponent<HeroProps> = (props) => {
  const { type, heading, image } = props || {}

  if (!type || type === "none") return null
  if (!heading && !image) return null

  const HeroToRender = heroes[type]

  if (!HeroToRender) return null

  return <HeroToRender {...props} />
}
