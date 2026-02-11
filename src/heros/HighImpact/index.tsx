import { Calendar } from "lucide-react"
import Link from "next/link"
import { FunctionComponent } from "react"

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
          {heading && <h1 className="heading-display">{heading}</h1>}
          {subheading && <h3 className="subheading">{subheading}</h3>}

          <div className="cta-group">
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
          </div>
        </div>
      </div>
    </section>
  )
}
