import { Decrypt } from '../components/Decrypt'
import { XrayNote } from '../components/XrayNote'
import { profile } from '../data/profile'
import './intro.css'

export function Intro() {
  return (
    <section id="intro" className="intro" aria-labelledby="intro-title">
      {/* The particle portrait (Phase 3) assembles over this stage; the duotone photo is its static fallback. */}
      <div className="intro__stage" aria-hidden="true">
        <div className="intro__portrait">
          <img
            src="/assets/ranger-portrait-640.webp"
            alt=""
            width={640}
            height={800}
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <span className="intro__ring intro__ring--outer" />
        <span className="intro__ring intro__ring--inner" />
      </div>
      <XrayNote>stack · React 19 + TypeScript + Vite · every page pre-rendered to HTML, then hydrated</XrayNote>
      <div className="intro__copy wrap">
        <Decrypt as="h1" id="intro-title" className="intro__title chrome-text" text={profile.shortName} />
        <p className="intro__sub">{profile.tagline}</p>
        <div className="intro__actions">
          <a className="btn btn--solid" href="#work">
            See the work
          </a>
          <a className="btn" href="#contact">
            Get in touch
          </a>
        </div>
      </div>
    </section>
  )
}
