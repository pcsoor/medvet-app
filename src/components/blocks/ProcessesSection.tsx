type Process = {
  stepDescription?: string | null
  id?: string | null
}

type ProcessesSectionProps = {
  sectionLabel?: string | null
  processes?: Process[] | null
}

export function ProcessesSection({ sectionLabel, processes }: Readonly<ProcessesSectionProps>) {
  if (!processes || processes.length === 0) return null

  return (
    <div className="processs">
      <h3 className="processs__title">{sectionLabel}</h3>
      <div className="processs__list">
        {processes.map((process, index) => (
          <div key={process.id || index} className="processs__item">
            <span className="processs__number">{index + 1}</span>
            <p className="processs__text">{process.stepDescription}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
