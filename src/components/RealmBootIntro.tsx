import { useCallback, useEffect, useRef, useState } from 'react'

function shouldPlayBootIntro(): boolean {
  if (typeof window === 'undefined') return false
  if (navigator.webdriver === true) return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    if (window.sessionStorage.getItem('realm_awakened') === '1') return false
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return true
}

function markRealmAwakened() {
  try {
    window.sessionStorage.setItem('realm_awakened', '1')
  } catch {
    // Ignore storage access errors
  }
}

export function RealmBootIntro({ onOpening }: { onOpening?: () => void }) {
  const [mounted, setMounted] = useState<boolean>(() => shouldPlayBootIntro())
  const [splitting, setSplitting] = useState(false)
  const [percent, setPercent] = useState(0)
  const ringRef = useRef<SVGCircleElement>(null)
  const splitTriggeredRef = useRef(false)
  const unmountTimerRef = useRef<number>(0)
  const onOpeningRef = useRef(onOpening)
  onOpeningRef.current = onOpening

  const triggerGateSplit = useCallback(() => {
    if (splitTriggeredRef.current) return
    splitTriggeredRef.current = true
    markRealmAwakened()
    setPercent(100)
    if (ringRef.current) {
      ringRef.current.style.strokeDashoffset = '0'
    }
    setSplitting(true)
    onOpeningRef.current?.()
    window.clearTimeout(unmountTimerRef.current)
    unmountTimerRef.current = window.setTimeout(() => {
      setMounted(false)
    }, 880)
  }, [])

  useEffect(() => {
    if (!mounted) return

    const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onReducedChange = () => {
      if (reducedMedia.matches) {
        markRealmAwakened()
        setMounted(false)
      }
    }
    reducedMedia.addEventListener('change', onReducedChange)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter') {
        event.preventDefault()
        triggerGateSplit()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    const durationMs = 1400
    const start = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      if (splitTriggeredRef.current) return
      const raw = Math.min(Math.max((now - start) / durationMs, 0), 1)
      // easeOutCubic: 1 - (1 - t)^3
      const eased = 1 - Math.pow(1 - raw, 3)
      const pct = Math.round(eased * 100)
      setPercent(pct)
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = (100 - eased * 100).toFixed(2)
      }
      if (raw < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        triggerGateSplit()
      }
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(unmountTimerRef.current)
      window.removeEventListener('keydown', onKeyDown)
      reducedMedia.removeEventListener('change', onReducedChange)
    }
  }, [mounted, triggerGateSplit])

  if (!mounted) return null

  const statusText =
    percent < 46
      ? 'UNSEALING SANCTUM GATES...'
      : percent < 96
        ? 'ATTUNING ASTRAL WAYSTONES...'
        : 'REALM UNSEALED // ENTER'

  return (
    <div
      className={`sanctum-boot-overlay ${splitting ? 'is-splitting' : ''}`}
      role="region"
      aria-label="Sanctum entrance sequence"
    >
      {/* Left & Right Obsidian-and-Gold Sanctuary Doors (decorative only) */}
      <div className="sanctum-door sanctum-door--left" aria-hidden="true">
        <svg className="sanctum-door-filigree" viewBox="0 0 400 900" fill="none" preserveAspectRatio="none">
          <path
            d="M398 60 H260 L210 110 V790 L260 840 H398"
            stroke="rgba(240,192,90,0.28)"
            strokeWidth="1.5"
          />
          <path
            d="M398 140 H300 L268 172 V728 L300 760 H398"
            stroke="rgba(70,240,210,0.2)"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
        </svg>
      </div>

      <div className="sanctum-door sanctum-door--right" aria-hidden="true">
        <svg className="sanctum-door-filigree" viewBox="0 0 400 900" fill="none" preserveAspectRatio="none">
          <path
            d="M2 60 H140 L190 110 V790 L140 840 H2"
            stroke="rgba(240,192,90,0.28)"
            strokeWidth="1.5"
          />
          <path
            d="M2 140 H100 L132 172 V728 L100 760 H2"
            stroke="rgba(70,240,210,0.2)"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
        </svg>
      </div>

      {/* Glowing 1.5px Golden Center Seam */}
      <div className="sanctum-center-seam" aria-hidden="true" />

      {/* Centered Golden SVG Seal Ring & Counter-Rotating 8-Point Spirit-Aqua Star */}
      <div className="sanctum-seal-cluster" aria-hidden="true">
        <div className="sanctum-seal-ring-wrap">
          <svg className="sanctum-seal-svg" viewBox="0 0 220 220" fill="none">
            <circle
              cx="110"
              cy="110"
              r="98"
              stroke="rgba(240,192,90,0.18)"
              strokeWidth="1.2"
            />
            <circle
              cx="110"
              cy="110"
              r="88"
              stroke="rgba(70,240,210,0.2)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <circle
              ref={ringRef}
              cx="110"
              cy="110"
              r="98"
              stroke="#F0C05A"
              strokeWidth="2.6"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset="100"
              transform="rotate(-90 110 110)"
            />
          </svg>

          {/* Counter-Rotating 8-Point Spirit-Aqua Star */}
          <svg className="sanctum-aqua-star" viewBox="0 0 120 120" fill="none">
            <polygon
              points="60,8 73,47 112,60 73,73 60,112 47,73 8,60 47,47"
              stroke="#46F0D2"
              strokeWidth="1.6"
              fill="rgba(70,240,210,0.08)"
            />
            <polygon
              points="60,20 70,50 100,60 70,70 60,100 50,70 20,60 50,50"
              stroke="#F0C05A"
              strokeWidth="1.2"
              transform="rotate(45 60 60)"
            />
            <circle cx="60" cy="60" r="4" fill="#F0C05A" />
          </svg>

          <span className="sanctum-percent">{String(percent).padStart(2, '0')}%</span>
        </div>

        <p className="sanctum-status-phase">{statusText}</p>
      </div>

      {/* Visible Keyboard-Accessible SKIP INTRO Button (NEVER inside aria-hidden) */}
      <button
        type="button"
        className="sanctum-skip-btn"
        onClick={triggerGateSplit}
      >
        SKIP INTRO
      </button>
    </div>
  )
}
