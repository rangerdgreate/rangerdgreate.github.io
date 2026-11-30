import { ProjectCard, ProjectLinks, VisibilityBadge } from '../components/ProjectCard'
import { XrayNote } from '../components/XrayNote'
import { RichText } from '../components/RichText'
import { projects } from '../data/projects'
import './work.css'

// The four stages a CyberScan scan moves through, described only with listed features.
const LAYERS = [
  { name: 'crawler', detail: 'Quick, Full, or Authenticated scan profile sets what gets visited.' },
  { name: 'checks', detail: 'OWASP-aligned checks, security headers, SSL/TLS, potential XSS and SQL injection indicators.' },
  { name: 'scoring', detail: 'Severity classification and risk scoring.' },
  { name: 'report', detail: 'Findings dashboard, scan history, reports, and comparison with earlier scans.' },
] as const

export function Work() {
  const poster = projects.find((project) => project.tier === 'poster')!
  const cards = projects.filter((project) => project.tier === 'card')
  const lab = projects.filter((project) => project.tier === 'lab')
  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <XrayNote>CyberScan · Python · Flask · Requests · BeautifulSoup · private repository</XrayNote>
      <div className="wrap">
        <h2 id="work-title" className="marker">
          <span className="roman" aria-hidden="true">
            II
          </span>
          <span>
            <span aria-hidden="true">· </span>Work
          </span>
        </h2>

        <article className="poster project-cyberscan" aria-labelledby="poster-title">
          <h3 id="poster-title" className="poster__title chrome-text">
            {poster.name}.
          </h3>
          <div className="poster__copy">
            <p className="poster__meta mono">
              Solo project · Python / Flask · build time <RichText text="[X weeks]" />
            </p>
            <p className="poster__summary">{poster.summary}</p>
            <p className="poster__note">
              <VisibilityBadge project={poster} /> {poster.note}
            </p>
            <ProjectLinks project={poster} />
          </div>
          {/* On scroll (Phase 4 motion) the stack explodes into 3D, a red scan beam passes through
              and flags the checks layer, then it snaps back. Static and readable without it. */}
          <div className="poster__stack">
            <ol className="poster__layers" aria-label="How a CyberScan scan flows">
              {LAYERS.map((layer, index) => (
                <li key={layer.name} className={`layer layer--${layer.name}`}>
                  <span className="layer__index mono" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <span className="layer__name">{layer.name}</span>
                  <span className="layer__detail">{layer.detail}</span>
                  {layer.name === 'checks' && (
                    <span className="layer__flag mono" aria-hidden="true">
                      ⚑ flagged
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <span className="poster__beam" aria-hidden="true" />
          </div>
        </article>

        <ul className="cards" aria-label="More projects">
          {cards.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>

        <div className="lab">
          <h3 className="lab__title label">Also in the lab</h3>
          <ul className="lab__list">
            {lab.map((project) => (
              <li key={project.id} className={`lab__item project-${project.id}`}>
                <div className="lab__head">
                  <h4>{project.name}</h4>
                  <span className="mono">{project.category}</span>
                </div>
                <p>{project.summary}</p>
                <p className="lab__note">
                  <RichText text={project.note} />
                </p>
                <ProjectLinks project={project} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
