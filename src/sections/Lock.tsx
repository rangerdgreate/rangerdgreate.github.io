import { Decrypt } from '../components/Decrypt'
import { PadlockGlyph } from '../components/PadlockGlyph'
import { projects } from '../data/projects'
import './lock.css'

const NODES = ['cyberscan', 'websentry', 'shopora', 'webguard'] as const

export function Lock() {
  const nodes = NODES.map((id) => projects.find((project) => project.id === id)!)
  return (
    <section id="lock" className="lock" aria-labelledby="lock-title">
      {/* The real-time 3D scene (Phase 3) renders behind this stage; the SVG lock is its static stand-in. */}
      <div className="lock__stage" aria-hidden="true">
        <span className="lock__orbit lock__orbit--a" />
        <span className="lock__orbit lock__orbit--b" />
        <span className="lock__orbit lock__orbit--c" />
        <PadlockGlyph className="lock__glyph" />
        {nodes.map((project, index) => (
          <span key={project.id} className={`lock__node lock__node--${index + 1}`}>
            {project.name}
          </span>
        ))}
      </div>
      <div className="lock__copy wrap">
        <Decrypt as="h2" id="lock-title" className="lock__title chrome-text" text="Nothing Gets In." />
        <p className="lock__lede">
          A chrome padlock in chains, sitting at the centre of a network of my projects. Every few seconds a red
          attack packet tries its luck.
        </p>
        <ul className="lock__list" aria-label="Projects on the network">
          {nodes.map((project) => (
            <li key={project.id}>
              <a href={`/work/${project.id}/`}>{project.name}</a>
            </li>
          ))}
        </ul>
      </div>
      <div className="lock__hud mono" aria-hidden="true">
        <span>
          attacks blocked this visit: <span className="lock__count">0</span>
        </span>
        <span className="lock__hud-note">game counter · not a real statistic</span>
      </div>
    </section>
  )
}
