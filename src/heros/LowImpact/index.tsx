import Link from "next/link"
import { FunctionComponent } from "react"
import { Calendar } from "lucide-react"

import { BackButton } from "@/components/ui/BackButton"
import { Button } from "@/components/ui/Button"
import { Media } from "@/components/Media"
import { Page } from "@/payload-types"

export const LowImpactHero: FunctionComponent<Page["hero"]> = ({
  heading,
  subheading,
  links,
  image,
  backButton,
}) => {
  const showBackButton = backButton?.enabled

  return (
    <section className="hero-lowimpact">
      <div className="container">
        {image && typeof image === "object" && (
          <div className="hero-lowimpact__background-image">
            <Media resource={image} fill />
            <div className="overlay overlay--hero" />
          </div>
        )}

        <div className="hero-lowimpact__content">
          {showBackButton && <BackButton label={backButton?.label} url={backButton?.url} />}
          {heading && <h1 className="heading-h1">{heading}</h1>}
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
