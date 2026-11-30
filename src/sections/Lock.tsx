import { Decrypt } from '../components/Decrypt'
import { XrayNote } from '../components/XrayNote'
import { projects } from '../data/projects'
import './lock.css'

const NODES = ['cyberscan', 'websentry', 'shopora', 'webguard'] as const

export function Lock() {
  const nodes = NODES.map((id) => projects.find((project) => project.id === id)!)
  return (
    <section id="lock" className="lock" aria-labelledby="lock-title">
      {/* The real-time 3D scene renders behind this stage. Without it (no WebGL, reduced motion,
          no JavaScript) a still captured from that scene stands in, matched to the theme. */}
      <div className="lock__stage" aria-hidden="true">
        <img className="lock__poster lock__poster--dark" src="/assets/lock-poster-dark.webp" alt="" width={960} height={960} loading="lazy" decoding="async" />
        <img className="lock__poster lock__poster--light" src="/assets/lock-poster-light.webp" alt="" width={960} height={960} loading="lazy" decoding="async" />
      </div>
      <XrayNote>scene · three.js + React Three Fiber, lazy-loaded after first paint · procedural padlock · bloom on emissive parts only</XrayNote>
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
