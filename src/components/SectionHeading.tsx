type Props = {
  number: string
  eyebrow: string
  title: string
  accent?: string
  description?: string
}

const REALM_LABELS: Record<string, string> = {
  '01': 'REALM I — ABOUT',
  '02': 'REALM II — SKILLS',
  '03': 'REALM III — PROJECTS',
  '04': 'REALM IV — CERTIFICATIONS',
  '05': 'REALM V — RESUME',
}

export function SectionHeading({ number, eyebrow, title, accent, description }: Props) {
  const realm = REALM_LABELS[number]
  return (
    <div className="section-heading" data-reveal>
      <div className="eyebrow" aria-hidden="true">
        <span>❖ {realm ?? eyebrow}</span>
        {realm && <span className="eyebrow-sub">{eyebrow}</span>}
      </div>
      <h2>
        {title}
        {accent && (
          <>
            {' '}
            <span className="text-accent">{accent}</span>
          </>
        )}
      </h2>
      <div className="filigree-divider" aria-hidden="true">
        <span className="filigree-wing filigree-wing--left" />
        <span className="filigree-gem">❖</span>
        <span className="filigree-wing filigree-wing--right" />
      </div>
      {description && <p>{description}</p>}
    </div>
  )
}
