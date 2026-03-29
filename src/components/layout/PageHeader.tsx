interface PageHeaderProps {
  heading?: string | null
  subheading?: string | null
  centered?: boolean | null
}

export function PageHeader({ heading, subheading, centered = true }: PageHeaderProps) {
  if (!heading && !subheading) return null

  return (
    <div className={`page-header ${centered ? "page-header--centered" : ""}`}>
      <div className="container">
        {heading && <h3 className="page-header__heading">{heading}</h3>}
        {subheading && <div className="page-header__divider" />}
        {subheading && <p className="page-header__subheading">{subheading}</p>}
      </div>
    </div>
  )
}
