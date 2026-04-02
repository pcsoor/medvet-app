interface SectionHeadingProps {
  heading: string
  subheading?: string | null
  dark?: boolean
}

export function SectionHeading({ heading, subheading, dark }: Readonly<SectionHeadingProps>) {
  return (
    <div className={`section-heading${dark ? " section-heading--dark" : ""}`}>
      <h2 className="section-heading__title">{heading}</h2>
      <div className="section-heading__divider"></div>
      {subheading && <p className="section-heading__subtitle">{subheading}</p>}
    </div>
  )
}
