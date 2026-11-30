import { profile } from '../data/profile'
import './site-footer.css'

export function SiteFooter({ linkBase }: { linkBase: '' | '/' }) {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div className="site-footer__id">
          <a className="brand" href={`${linkBase}#intro`}>
            <span aria-hidden="true">R · W</span>
            <span className="sr-only">Back to top</span>
          </a>
          <p className="mono">
            © {__BUILD_YEAR__} {profile.shortName} · {profile.handle}
          </p>
        </div>
        <details className="hardened">
          <summary>How this site is hardened</summary>
          <ul>
            <li>
              A strict Content-Security-Policy: scripts load only from this site, the one inline script is allowed
              by its SHA-256 hash, inline styles and plugins are blocked, and forms cannot submit anywhere.
            </li>
            <li>No trackers, analytics, ads or third-party requests. Fonts are self-hosted.</li>
            <li>
              Referrer-Policy is <code>no-referrer</code>, and every external link opens with{' '}
              <code>noopener noreferrer</code>.
            </li>
            <li>The whole page is pre-rendered HTML, so it reads without JavaScript.</li>
            <li>
              A <a href="/.well-known/security.txt">security.txt</a> says how to report a vulnerability.
            </li>
            <li>
              Limits, stated plainly: GitHub Pages can’t send custom HTTP headers. HTTPS and HSTS come from GitHub,
              and framing protection (<code>frame-ancestors</code>) can’t be set from a meta tag.
            </li>
          </ul>
        </details>
        <ul className="site-footer__links">
          <li>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              GitHub profile<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={`mailto:${profile.email}`}>Email</a>
          </li>
        </ul>
      </div>
    </footer>
  )
}
