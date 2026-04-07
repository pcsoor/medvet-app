import { Calendar } from "lucide-react"
import { FunctionComponent } from "react"

import { NavLink } from "@/components/layout/NavLink"
import { Media } from "@/components/media"
import { FadeIn } from "@/components/ui/animations/FadeIn"
import { BackButton } from "@/components/ui/BackButton"
import { Button } from "@/components/ui/Button"
import { Link, type Href } from "@/i18n/routing"
import { Page } from "@/payload-types"
import { getHref } from "@/utilities/formatLink"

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
                const href = link.type === "custom" ? link.url : getHref(link.reference?.value)
                if (!href) return null
                const btn = (
                  <Button
                    size="lg"
                    variant={link.appearance || "default"}
                    iconLeft={isSecondary ? <Calendar size={18} /> : undefined}
                  >
                    {link.label}
                  </Button>
                )
                if (href.includes("#")) {
                  return (
                    <NavLink
                      key={i}
                      item={{
                        id: `hero-link-${i}`,
                        label: link.label,
                        href,
                        newTab: link.newTab ?? null,
                      }}
                      className={`cta-${link.appearance}`}
                    >
                      {btn}
                    </NavLink>
                  )
                }
                return (
                  <Link
                    key={i}
                    // CMS-driven href — bypass strict pathnames typing.
                    href={href as unknown as Href}
                    target={link.newTab ? "_blank" : "_self"}
                    className={`cta-${link.appearance}`}
                  >
                    {btn}
                  </Link>
                )
              })}
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
