import { Calendar } from "lucide-react"
import Link from "next/link"
import { FunctionComponent } from "react"

import { FadeIn } from "@/components/animations/FadeIn"
import { Media } from "@/components/Media"
import { BackButton } from "@/components/ui/BackButton"
import { Button } from "@/components/ui/Button"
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
          {showBackButton && (
            <FadeIn index={0}>
              <BackButton label={backButton?.label} url={backButton?.url} />
            </FadeIn>
          )}
          {heading && (
            <FadeIn index={showBackButton ? 1 : 0}>
              <h1 className="heading-h1">{heading}</h1>
            </FadeIn>
          )}
          {subheading && (
            <FadeIn index={showBackButton ? 2 : 1}>
              <h3 className="subheading">{subheading}</h3>
            </FadeIn>
          )}

          <FadeIn index={showBackButton ? 3 : 2} className="cta-group">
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
