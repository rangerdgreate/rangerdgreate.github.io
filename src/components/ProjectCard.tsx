import { useRef } from 'react'
import type { Project } from '../data/projects'
import { useTilt } from '../hooks/useTilt'
import { RichText } from './RichText'

export function ExternalLink({ href, label, context }: { href: string; label: string; context: string }) {
  return (
    <a className="btn" href={href} target="_blank" rel="noopener noreferrer">
      {label}
      <span className="sr-only">
        : {context} (opens in a new tab)
      </span>
    </a>
  )
}

export function VisibilityBadge({ project }: { project: Project }) {
  if (!project.visibility) return null
  return (
    <span className={`badge badge--${project.visibility.toLowerCase()}`}>{project.visibility} repository</span>
  )
}

export function ProjectLinks({ project, withCaseStudy = true }: { project: Project; withCaseStudy?: boolean }) {
  return (
    <div className="project-links">
      {withCaseStudy && (
        <a className="btn btn--solid" href={`/work/${project.id}/`} aria-label={`Case study: ${project.name}`}>
          Case study
        </a>
      )}
      {project.liveUrl && <ExternalLink href={project.liveUrl} label="Visit Website" context={project.name} />}
      {project.repository && <ExternalLink href={project.repository} label="View on GitHub" context={project.name} />}
    </div>
  )
}

export function ProjectCard({ project }: { project: Project }) {
  const titleId = `${project.id}-title`
  const card = useRef<HTMLElement>(null)
  useTilt(card)
  return (
    <article
      ref={card}
      className={`project-card project-${project.id}${project.tone === 'attack' ? ' project-card--attack' : ''}`}
      aria-labelledby={titleId}
    >
      <div className="project-card__top">
        <span className="mono project-card__category">{project.category}</span>
        <VisibilityBadge project={project} />
      </div>
      {project.tagline && <p className="project-card__tagline">{project.tagline}</p>}
      <h3 id={titleId} className="project-card__title">
        {project.name}
      </h3>
      <p className="project-card__role mono">
        <RichText text={project.role} />
      </p>
      <p className="project-card__summary">{project.summary}</p>
      <ul className="tags" aria-label={`${project.name} technologies`}>
        {project.technologies.slice(0, 5).map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>
      <p className="project-card__note">
        <RichText text={project.note} />
      </p>
      <ProjectLinks project={project} />
    </article>
  )
}
