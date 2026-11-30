import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'

// Fictional findings on a fictional site, always labelled as sample data.
const SAMPLE_FINDINGS = [
  { severity: 'High', title: 'Missing Content-Security-Policy header', spot: 'header' },
  { severity: 'Medium', title: 'Session cookie without the Secure flag', spot: 'login' },
  { severity: 'Medium', title: 'Possible reflected XSS in the search parameter', spot: 'search' },
  { severity: 'Low', title: 'Server version disclosed in response headers', spot: 'footer' },
] as const

const severityAt = (spot: string) => SAMPLE_FINDINGS.find((finding) => finding.spot === spot)?.severity

/** The same fictional page twice: plain ("before"), and with its findings marked ("after"). */
function MockSite({ marked = false }: { marked?: boolean }) {
  const mark = (spot: string) => (marked ? { 'data-severity': severityAt(spot)?.toLowerCase() } : {})
  return (
    <div className="mock-site">
      <div className="mock-site__nav" {...mark('header')}>
        <span className="mock-site__logo" />
        <span className="mock-site__links" />
        <span className="mock-site__search" {...mark('search')} />
      </div>
      <div className="mock-site__hero">
        <span className="mock-site__heading" />
        <span className="mock-site__text" />
        <span className="mock-site__text mock-site__text--short" />
        <span className="mock-site__cta" />
      </div>
      <div className="mock-site__login" {...mark('login')}>
        <span className="mock-site__field" />
        <span className="mock-site__field" />
        <span className="mock-site__button" />
      </div>
      <div className="mock-site__cards">
        <span />
        <span />
        <span />
      </div>
      <div className="mock-site__footer" {...mark('footer')} />
    </div>
  )
}

const clampPercent = (value: number) => Math.round(Math.min(100, Math.max(0, value)))

/**
 * Before/after comparison: a mock website, and the same site with CyberScan-style findings
 * marked on it. The native range input is the accessible control; the drag handle mirrors it.
 * The reveal is a transform-only wipe driven by the --split custom property (0–100).
 */
export function BeforeAfter() {
  const [split, setSplit] = useState(50)
  const compare = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  useEffect(() => {
    compare.current?.style.setProperty('--split', String(split))
  }, [split])

  const fromPointer = (event: ReactPointerEvent<HTMLElement>) => {
    const box = compare.current?.getBoundingClientRect()
    if (box) setSplit(clampPercent(((event.clientX - box.left) / box.width) * 100))
  }

  return (
    <>
      <div
        ref={compare}
        className="before-after"
        onPointerDown={(event) => {
          if (event.button !== 0) return
          dragging.current = true
          event.currentTarget.setPointerCapture(event.pointerId)
          fromPointer(event)
        }}
        onPointerMove={(event) => dragging.current && fromPointer(event)}
        onPointerUp={() => {
          dragging.current = false
        }}
        onPointerCancel={() => {
          dragging.current = false
        }}
      >
        <div className="before-after__layer before-after__before" role="img" aria-label="Before: a mock website">
          <MockSite />
          <span className="before-after__tag mono">before</span>
        </div>
        <div className="before-after__reveal">
          <div
            className="before-after__layer before-after__after"
            role="img"
            aria-label="After: the same site with four sample findings marked (listed below)"
          >
            <MockSite marked />
            <span className="before-after__tag mono">after · sample data</span>
          </div>
        </div>
        <div className="before-after__track" aria-hidden="true">
          <span className="before-after__handle">
            <span className="before-after__grip">⟷</span>
          </span>
        </div>
      </div>
      <label className="demo__range">
        <span className="mono">Reveal findings</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={split}
          aria-valuetext={`Findings revealed: ${split}%`}
          onChange={(event) => setSplit(clampPercent(Number(event.target.value)))}
        />
      </label>
      <ul className="findings" aria-label="Sample findings">
        {SAMPLE_FINDINGS.map((finding) => (
          <li key={finding.title} className={`finding finding--${finding.severity.toLowerCase()}`} data-spot={finding.spot}>
            <span className="finding__severity mono">{finding.severity}</span>
            <span>{finding.title}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
