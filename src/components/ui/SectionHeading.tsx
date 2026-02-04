interface SectionHeadingProps {
  heading: string
  subheading?: string | null
}

export function SectionHeading({ heading, subheading }: Readonly<SectionHeadingProps>) {
  return (
    <div className={"section-heading"}>
      <h2 className="section-heading__title">{heading}</h2>
      {subheading && <p className="section-heading__subtitle">{subheading}</p>}
    </div>
  )
}
