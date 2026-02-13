import { Calendar } from "lucide-react"
import Link from "next/link"
import { FunctionComponent } from "react"

import { FadeIn } from "@/components/animations/FadeIn"
import { Media } from "@/components/Media"
import { Button } from "@/components/ui/Button"
import { Page } from "@/payload-types"

export const HighImpactHero: FunctionComponent<Page["hero"]> = ({
  heading,
  subheading,
  links,
  image,
}) => {
  return (
    <section className="hero-highimpact">
      <div className="container">
        {image && typeof image === "object" && (
          <div className="hero-highimpact__background-image">
            <Media resource={image} fill />
            <div className="overlay overlay--hero" />
          </div>
        )}

        <div className="hero-highimpact__content">
          {heading && (
            <FadeIn index={0}>
              <h1 className="heading-display">{heading}</h1>
            </FadeIn>
          )}
          {subheading && (
            <FadeIn index={1}>
              <h3 className="subheading">{subheading}</h3>
            </FadeIn>
          )}

          <FadeIn index={2} className="cta-group">
            {Array.isArray(links) &&
              links.length > 0 &&
              links.map(({ link }, i) => {
                const isSecondary = link.appearance === "outline"
                return (
                  <Link
                    key={i}
                    href={link.url || ""}
                    target={link.newTab ? "_blank" : "_self"}
                    className={`cta-${link.appearance}`}
                  >
                    <Button
                      size="lg"
                      variant={link.appearance || "default"}
                      iconLeft={isSecondary ? <Calendar size={18} /> : undefined}
                    >
                      {link.label}
                    </Button>
                  </Link>
                )
              })}
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
