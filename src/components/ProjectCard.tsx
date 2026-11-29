import { useEffect, useRef } from 'react'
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

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']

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
  const cardRef = useRef<HTMLElement>(null)

  // 60fps pointer-tracked 3D spring tilt & radial gold foil sheen (no React re-renders)
  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    const media = window.matchMedia(
      '(min-width: 769px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    )
    let dispose = () => {}

    const configure = () => {
      dispose()
      if (!media.matches) return

      let frame = 0
      let bounds = el.getBoundingClientRect()
      const target = { x: 0, y: 0, sx: 50, sy: 25 }
      const current = { ...target }
      const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

      const animate = () => {
        frame = 0
        let moving = false
        for (const key of ['x', 'y', 'sx', 'sy'] as const) {
          const diff = target[key] - current[key]
          current[key] += diff * 0.14
          if (Math.abs(diff) > 0.02) moving = true
          else current[key] = target[key]
        }
        const maxDeg = featured ? 4.5 : 6.5
        el.style.setProperty('--card-rx', `${(-current.y * maxDeg).toFixed(2)}deg`)
        el.style.setProperty('--card-ry', `${(current.x * maxDeg).toFixed(2)}deg`)
        el.style.setProperty('--sheen-x', `${current.sx.toFixed(1)}%`)
        el.style.setProperty('--sheen-y', `${current.sy.toFixed(1)}%`)
        if (moving) frame = window.requestAnimationFrame(animate)
      }

      const request = () => {
        if (!frame) frame = window.requestAnimationFrame(animate)
      }

      const onEnter = () => {
        bounds = el.getBoundingClientRect()
      }

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return
        const nx = clamp((e.clientX - bounds.left) / Math.max(bounds.width, 1), 0, 1)
        const ny = clamp((e.clientY - bounds.top) / Math.max(bounds.height, 1), 0, 1)
        target.x = (nx - 0.5) * 2
        target.y = (ny - 0.5) * 2
        target.sx = nx * 100
        target.sy = ny * 100
        request()
      }

      const onLeave = () => {
        target.x = 0
        target.y = 0
        target.sx = 50
        target.sy = 25
        request()
      }

      el.addEventListener('pointerenter', onEnter)
      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerleave', onLeave)

      dispose = () => {
        window.cancelAnimationFrame(frame)
        el.removeEventListener('pointerenter', onEnter)
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerleave', onLeave)
        for (const prop of ['--card-rx', '--card-ry', '--sheen-x', '--sheen-y']) {
          el.style.removeProperty(prop)
        }
      }
    }

    configure()
    media.addEventListener('change', configure)
    return () => {
      dispose()
      media.removeEventListener('change', configure)
    }
  }, [featured])

  const Icon =
    { cyberscan: ScanLine, shopora: Globe2, webguard: ShieldCheck, stellar: Blocks }[project.id] ??
    Blocks
  const tomeCode = `TOME ${ROMAN[index] ?? String(index + 1)}`

  return (
    <article
      ref={cardRef}
      className={`project-card project-${project.id} ${featured ? 'project-featured' : ''}`}
      data-reveal
    >
      {/* Radial gold foil sheen overlay */}
      <div className="monolith-sheen" aria-hidden="true" />

      {/* Igniting SVG corner runes (stroke-dashoffset) */}
      <svg className="monolith-rune monolith-rune--tl" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M2 34 V8 L8 2 H34" pathLength={100} />
        <circle cx="8" cy="8" r="2" />
      </svg>
      <svg className="monolith-rune monolith-rune--tr" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M34 34 V8 L28 2 H2" pathLength={100} />
        <circle cx="28" cy="8" r="2" />
      </svg>
      <svg className="monolith-rune monolith-rune--bl" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M2 2 V28 L8 34 H34" pathLength={100} />
        <circle cx="8" cy="28" r="2" />
      </svg>
      <svg className="monolith-rune monolith-rune--br" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M34 2 V28 L28 34 H2" pathLength={100} />
        <circle cx="28" cy="28" r="2" />
      </svg>

      <div className="project-art" aria-hidden="true">
        <div className="art-grid" />
        <div className="art-orbit art-orbit-one" />
        <div className="art-orbit art-orbit-two" />
        <div className="project-symbol">
          <Icon size={featured ? 52 : 40} strokeWidth={1.25} />
        </div>
        <span className="case-stamp">❖ {tomeCode}</span>
        <span className="art-corner">
          {project.id === 'cyberscan'
            ? 'SECURITY × CURIOSITY'
            : project.id === 'shopora'
              ? 'COMMERCE × CONNECTION'
              : project.id === 'webguard'
                ? 'LEADERSHIP × SECURITY'
                : 'LEARN × EXPLORE'}
        </span>
        <span className="concept-label">ASTRAL MONOLITH</span>
        {featured && (
          <span className="featured-label">
            <span className="status-dot" /> GRAND QUEST
          </span>
        )}
      </div>

      <div className="project-content">
        <div className="project-topline">
          <div className="project-meta-left">
            <span className="project-case-id" aria-hidden="true">
              {tomeCode}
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
        <h3 className="monolith-floating-title">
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
          <button className="crest-button text-button" onClick={() => onOpen(project)}>
            Project overview <ArrowUpRight size={16} />
            <span className="sr-only">: {project.name}</span>
          </button>
          <div className="project-external-links">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                Visit Website <ArrowUpRight size={16} />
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
