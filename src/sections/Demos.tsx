import './demos.css'

// Sample findings shown on the "after" side of the slider. Fictional, and labelled as sample data.
const SAMPLE_FINDINGS = [
  { severity: 'High', title: 'Missing Content-Security-Policy header' },
  { severity: 'Medium', title: 'Session cookie without the Secure flag' },
  { severity: 'Medium', title: 'Possible reflected XSS in the search parameter' },
  { severity: 'Low', title: 'Server version disclosed in response headers' },
] as const

export function Demos() {
  return (
    <section id="demos" className="section demos" aria-labelledby="demos-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="demos-title" className="demos__title">
            Try it yourself.
          </h2>
          <p className="lede">
            Two small demos that run entirely in your browser. Nothing you type here is sent anywhere.
          </p>
        </div>
        <div className="demos__grid">
          <article className="demo" aria-labelledby="before-after-title">
            <header className="demo__head">
              <h3 id="before-after-title">Before / after a scan</h3>
              <span className="badge">sample data</span>
            </header>
            <div className="before-after" data-split="50">
              <div className="before-after__site" role="img" aria-label="Before: a mock website with a login field">
                <div className="mock-site">
                  <span className="mock-site__bar" />
                  <span className="mock-site__hero" />
                  <span className="mock-site__line" />
                  <span className="mock-site__line mock-site__line--short" />
                  <span className="mock-site__field" />
                </div>
              </div>
              <div className="before-after__findings">
                <p className="mono before-after__heading">CyberScan-style findings · sample data</p>
                <ul>
                  {SAMPLE_FINDINGS.map((finding) => (
                    <li key={finding.title} className={`finding finding--${finding.severity.toLowerCase()}`}>
                      <span className="finding__severity mono">{finding.severity}</span>
                      <span>{finding.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <label className="demo__range">
              <span className="mono">Reveal findings</span>
              <input type="range" min={0} max={100} defaultValue={50} name="reveal" />
            </label>
          </article>

          <article className="demo" aria-labelledby="hack-title">
            <header className="demo__head">
              <h3 id="hack-title">Hack this</h3>
              <span className="badge">client-side only</span>
            </header>
            <p className="demo__intro">
              A safe practice login. Try a classic injection and watch it get blocked. Nothing leaves this page.
            </p>
            <form className="hack-form" noValidate>
              <label className="hack-form__field">
                <span className="mono">username</span>
                <input name="username" type="text" autoComplete="off" spellCheck={false} />
              </label>
              <button type="submit" className="btn btn--solid">
                Test input
              </button>
            </form>
            <p className="hack-result mono" role="status" aria-live="polite" />
          </article>
        </div>
      </div>
    </section>
  )
}
