import { ArrowDown, ArrowDownToLine, ArrowRight, Github, Mail } from 'lucide-react'
import { profile, interests } from '../data/profile'
import { Portrait } from '../components/Portrait'
import { ThreatGlobe } from '../components/ThreatGlobe'
import '../styles/portrait.css'

const FEED_LINES = [
  { tag: 'SCAN', tone: 'cyan', label: 'headers check' },
  { tag: 'BLOCK', tone: 'red', label: 'SQLi indicator' },
  { tag: 'OK', tone: 'green', label: 'TLS config' },
  { tag: 'SCAN', tone: 'cyan', label: 'CSP policy check' },
  { tag: 'OK', tone: 'green', label: 'CSRF token check' },
  { tag: 'SCAN', tone: 'cyan', label: 'cookie flags check' },
] as const

export function Hero() {
  return (
    <section
      id="home"
      className="hero hero--portrait section-anchor"
      aria-labelledby="hero-heading"
    >
      <ThreatGlobe />
      <div className="container hero-layout">
        <div className="hero-copy">
          <a className="availability" href="#contact">
            <span className="status-dot" /> Open to OJT Opportunities <ArrowUpRightSmall />
          </a>
          <p className="hero-hello">Hi, I’m Ranger.</p>
          <h1 id="hero-heading">
            <span className="hero-name-line">
              <span className="hero-name-reveal">Ranger Aganon</span>
            </span>{' '}
            <span className="hero-name-line">
              <span className="hero-name-reveal">
                F. Wagayen<span className="name-dot">.</span>
              </span>
            </span>
          </h1>
          <p className="hero-headline">
            IT Student <span>|</span> Computer Security Major
          </p>
          <p className="hero-mantra">
            Building with purpose.
            <br />
            <span>Thinking security.</span>
          </p>
          <p className="hero-description">{profile.introduction}</p>
          <div className="hero-buttons">
            <a className="button button-primary" href="#projects">
              Explore My Projects <ArrowRight size={17} />
            </a>
            <a
              className="button button-secondary"
              href={__RESUME_AVAILABLE__ ? profile.resumeUrl : '#resume'}
              download={__RESUME_AVAILABLE__ || undefined}
            >
              <ArrowDownToLine size={16} />
              {__RESUME_AVAILABLE__ ? 'Download Resume' : 'View Resume'}
            </a>
          </div>
          <div className="hero-social">
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit Ranger Wagayen on GitHub"
            >
              <Github size={20} />
            </a>
            <a href={`mailto:${profile.email}`}>
              <Mail size={18} />
              <span>Contact Me</span>
            </a>
            <span className="hero-social-divider" />
            <span>Curious mind. Practical solutions.</span>
          </div>
          <div className="live-feed" aria-hidden="true">
            <div className="live-feed-header">
              <span className="live-feed-title">
                <span className="status-dot" /> LIVE FEED
              </span>
              <span className="live-feed-mode">TELEMETRY // SIM</span>
            </div>
            <div className="live-feed-viewport">
              <div className="live-feed-track">
                {[...FEED_LINES, ...FEED_LINES].map((item, idx) => (
                  <div className="live-feed-line" key={`${item.label}-${idx}`}>
                    <span className={`live-feed-tag live-feed-tag--${item.tone}`}>
                      {item.tag}
                    </span>
                    <span className="live-feed-text">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <Portrait />
      </div>
      <div className="container hero-footer">
        <div className="interest-list">
          {interests.map((interest, i) => (
            <span key={interest} style={{ animationDelay: `${i * 100}ms` }}>
              <span>+</span> {interest}
            </span>
          ))}
        </div>
        <a href="#about" className="scroll-cue" aria-label="Scroll to About">
          <ArrowDown size={16} />
        </a>
      </div>
    </section>
  )
}
function ArrowUpRightSmall() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">
      <path d="M4 12 12 4M4 4h8v8" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}
