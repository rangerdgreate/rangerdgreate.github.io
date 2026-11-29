import {
  ArrowUpRight,
  ArrowRight,
  Blocks,
  Globe2,
  LockKeyhole,
  ScanLine,
  ShieldCheck,
} from 'lucide-react'
import type { Project } from '../data/projects'

export function ProjectCard({
  project,
  index,
  featured,
  onOpen,
}: {
  project: Project
  index: number
  featured?: boolean
  onOpen: (p: Project) => void
}) {
  const Icon =
    { cyberscan: ScanLine, shopora: Globe2, webguard: ShieldCheck, stellar: Blocks }[project.id] ??
    Blocks
  const caseCode = `CASE // ${String(index + 1).padStart(2, '0')}`
  return (
    <article
      className={`project-card project-${project.id} ${featured ? 'project-featured' : ''}`}
      data-reveal
    >
      <div className="project-art" aria-hidden="true">
        <div className="art-grid" />
        <div className="art-orbit art-orbit-one" />
        <div className="art-orbit art-orbit-two" />
        <div className="project-symbol">
          <Icon size={featured ? 52 : 40} strokeWidth={1.2} />
        </div>
        <span className="case-stamp">{caseCode}</span>
        <span className="art-corner">
          {project.id === 'cyberscan'
            ? 'SECURITY × CURIOSITY'
            : project.id === 'shopora'
              ? 'COMMERCE × CONNECTION'
              : project.id === 'webguard'
                ? 'LEADERSHIP × SECURITY'
                : 'LEARN × EXPLORE'}
        </span>
        <span className="concept-label">MISSION SCHEMATIC</span>
        {featured && (
          <span className="featured-label">
            <span className="status-dot" /> PRIORITY FILE
          </span>
        )}
      </div>
      <div className="project-content">
        <div className="project-topline">
          <div className="project-meta-left">
            <span className="project-case-id" aria-hidden="true">
              {caseCode}
            </span>
            <span className="eyebrow">{project.category}</span>
          </div>
          <span
            className={`visibility ${project.visibility === 'Private' ? 'visibility--private' : 'visibility--public'}`}
          >
            {project.visibility === 'Private' && <LockKeyhole size={11} />} {project.visibility}{' '}
            repository
          </span>
        </div>
        <h3>
          {project.name}
          <span className="text-accent">.</span>
        </h3>
        <p className="project-role">{project.role}</p>
        <p className="project-summary">{project.summary}</p>
        <div className="tags">
          {project.technologies.slice(0, featured ? 6 : 5).map((t) => (
            <span key={t}>{t}</span>
          ))}
          {project.technologies.length > (featured ? 6 : 5) && (
            <span aria-label="More technologies in project details">
              +{project.technologies.length - (featured ? 6 : 5)}
            </span>
          )}
        </div>
        <p className="project-card-note">{project.note}</p>
        <div className="project-actions">
          <button className="text-button" onClick={() => onOpen(project)}>
            Project overview <ArrowUpRight size={17} />
            <span className="sr-only">: {project.name}</span>
          </button>
          <div className="project-external-links">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                Visit Website <ArrowUpRight size={17} />
                <span className="sr-only">: {project.name} (opens in a new tab)</span>
              </a>
            )}
            {project.repository && (
              <a href={project.repository} target="_blank" rel="noopener noreferrer">
                View on GitHub <ArrowRight size={15} />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
