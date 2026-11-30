import { BeforeAfter } from '../components/BeforeAfter'
import { XrayNote } from '../components/XrayNote'
import { HackThis } from '../components/HackThis'
import './demos.css'

export function Demos() {
  return (
    <section id="demos" className="section demos" aria-labelledby="demos-title">
      <XrayNote>form · no action URL · CSP form-action 'none' · every check runs in your browser</XrayNote>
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
            <BeforeAfter />
          </article>

          <article className="demo" aria-labelledby="hack-title">
            <header className="demo__head">
              <h3 id="hack-title">Hack this</h3>
              <span className="badge">client-side only</span>
            </header>
            <p className="demo__intro">
              A safe practice login. Try a classic injection and watch it get blocked. Nothing leaves this page.
            </p>
            <HackThis />
          </article>
        </div>
      </div>
    </section>
  )
}
