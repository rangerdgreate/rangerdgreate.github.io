import { projects } from '../data/projects'
import type { CaseStudy as CaseStudyContent, Project } from '../data/projects'
import { ProjectLinks, VisibilityBadge } from './ProjectCard'
import { Placeholder, RichText } from './RichText'
import './case-study.css'

const CHAPTERS: { key: keyof CaseStudyContent; title: string; roman: string }[] = [
  { key: 'problem', title: 'Problem', roman: 'I' },
  { key: 'built', title: 'What I built', roman: 'II' },
  { key: 'secured', title: 'How I secured it', roman: 'III' },
  { key: 'learned', title: 'What I learned', roman: 'IV' },
]

/**
 * A project's case study. `level` is the title's heading level: 1 as a standalone page,
 * 2 inside the home page's modal (where the page already has an h1).
 */
export function CaseStudy({ project, level }: { project: Project; level: 1 | 2 }) {
  const Title = level === 1 ? 'h1' : 'h2'
  const Chapter = level === 1 ? 'h2' : 'h3'
  const index = projects.indexOf(project)
  const next = projects[(index + 1) % projects.length]!
  const titleId = `case-${project.id}-title`
  return (
    <article
      className={`case-study case-study--${project.id}${project.tone === 'attack' ? ' case-study--attack' : ''}`}
      aria-labelledby={titleId}
    >
      <header className="case-study__head">
        <p className="case-study__meta">
          <span className="mono">{project.category}</span>
          <VisibilityBadge project={project} />
        </p>
        {project.tagline && <p className="case-study__tagline">{project.tagline}</p>}
        <Title id={titleId} className="case-study__title chrome-text">
          {project.fullName}
        </Title>
        <p className="case-study__role mono">
          <RichText text={project.role} />
        </p>
        <p className="lede">{project.summary}</p>
        <ProjectLinks project={project} withCaseStudy={false} />
      </header>

      <figure className="case-study__shot corner-frame">
        <span className="corner-frame__b" aria-hidden="true" />
        <Placeholder>project screenshot</Placeholder>
      </figure>

      <div className="case-study__chapters">
        {CHAPTERS.map((chapter) => (
          <section key={chapter.key} className="case-study__chapter" aria-labelledby={`${titleId}-${chapter.key}`}>
            <Chapter id={`${titleId}-${chapter.key}`} className="case-study__chapter-title">
              <span className="roman" aria-hidden="true">
                {chapter.roman}
              </span>{' '}
              {chapter.title}
            </Chapter>
            <ul>
              {project.caseStudy[chapter.key].map((line) => (
                <li key={line}>
                  <RichText text={line} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <aside className="case-study__note" aria-label="Context and limits">
        <p>
          <RichText text={project.note} />
        </p>
        <ul className="tags" aria-label={`${project.name} technologies`}>
          {project.technologies.map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
      </aside>

      <nav className="case-study__nav" aria-label="Case studies">
        <a href="/#work">
          <span aria-hidden="true">← </span>Back to work
        </a>
        <a href={`/work/${next.id}/`}>
          Next case study: {next.name}
          <span aria-hidden="true"> →</span>
        </a>
      </nav>
    </article>
  )
}
