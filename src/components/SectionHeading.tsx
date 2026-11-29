type Props = {
  number: string
  eyebrow: string
  title: string
  accent?: string
  description?: string
}

const SECTION_CODES: Record<string, string> = {
  '01': 'ABOUT',
  '02': 'SKILLS',
  '03': 'PROJECTS',
  '04': 'CERTIFICATIONS',
  '05': 'RESUME',
}

export function SectionHeading({ number, eyebrow, title, accent, description }: Props) {
  const code = SECTION_CODES[number]
  return (
    <div className="section-heading" data-reveal>
      <div className="eyebrow" aria-hidden="true">
        <span>
          // {number} — {code ?? eyebrow}
        </span>
        {code && <span className="eyebrow-sub">{eyebrow}</span>}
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
      {description && <p>{description}</p>}
    </div>
  )
}
