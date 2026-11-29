import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

const WAYSTONES = [
  { id: 'lore', label: 'Lore', target: '#about', rune: '❖', slot: 'ws-lore' },
  { id: 'arsenal', label: 'Arsenal', target: '#skills', rune: '✧', slot: 'ws-arsenal' },
  { id: 'quests', label: 'Quests', target: '#projects', rune: '◈', slot: 'ws-quests' },
  { id: 'seals', label: 'Seals', target: '#certifications', rune: '✵', slot: 'ws-seals' },
  { id: 'summon', label: 'Summon', target: '#contact', rune: '✦', slot: 'ws-summon' },
] as const

export function FantasyShrineStage({
  children,
  entering,
}: {
  children: ReactNode
  entering?: boolean
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const torchRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)

  // 60fps Cursor "Torchlight" Rim-Glow (Z = -20px) + opposite-shifting Ground Contact Shadow (Z = -15px)
  useEffect(() => {
    const stage = stageRef.current
    const torch = torchRef.current
    const shadow = shadowRef.current
    if (!stage || !torch || !shadow) return

    const media = window.matchMedia(
      '(min-width: 769px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    )
    let dispose = () => {}

    const configure = () => {
      dispose()
      if (!media.matches) {
        torch.style.transform = ''
        shadow.style.transform = ''
        return
      }

      let raf = 0
      const target = { x: 0, y: 0 }
      const current = { x: 0, y: 0 }
      const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

      const animate = () => {
        raf = 0
        const dx = target.x - current.x
        const dy = target.y - current.y
        current.x += dx * 0.12
        current.y += dy * 0.12

        const moving = Math.abs(dx) > 0.008 || Math.abs(dy) > 0.008
        if (!moving) {
          current.x = target.x
          current.y = target.y
        }

        // Torchlight shifts WITH cursor behind character (Z = -20px)
        const tx = (current.x * 36).toFixed(1)
        const ty = (current.y * 28).toFixed(1)
        torch.style.transform = `translateZ(-20px) translate3d(${tx}px, ${ty}px, 0)`

        // Ground contact shadow shifts OPPOSITE cursor on the stone altar (Z = -15px)
        const sx = (-current.x * 20).toFixed(1)
        const sy = (-current.y * 5).toFixed(1)
        const scaleX = (1 + Math.abs(current.x) * 0.09).toFixed(3)
        shadow.style.transform = `translateZ(-15px) translate3d(${sx}px, ${sy}px, 0) scaleX(${scaleX})`

        if (moving) {
          raf = window.requestAnimationFrame(animate)
        }
      }

      const requestTick = () => {
        if (!raf) raf = window.requestAnimationFrame(animate)
      }

      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return
        const rect = stage.getBoundingClientRect()
        if (rect.width <= 0 || rect.height <= 0) return
        const cx = rect.left + rect.width * 0.5
        const cy = rect.top + rect.height * 0.45
        target.x = clamp((event.clientX - cx) / (rect.width * 0.65), -1, 1)
        target.y = clamp((event.clientY - cy) / (rect.height * 0.65), -1, 1)
        requestTick()
      }

      const onWindowLeave = () => {
        target.x = 0
        target.y = 0
        requestTick()
      }

      window.addEventListener('pointermove', onPointerMove, { passive: true })
      document.addEventListener('mouseleave', onWindowLeave)

      dispose = () => {
        window.cancelAnimationFrame(raf)
        window.removeEventListener('pointermove', onPointerMove)
        document.removeEventListener('mouseleave', onWindowLeave)
        torch.style.transform = ''
        shadow.style.transform = ''
      }
    }

    configure()
    media.addEventListener('change', configure)
    return () => {
      dispose()
      media.removeEventListener('change', configure)
    }
  }, [])

  return (
    <div ref={stageRef} className={`shrine-stage-wrapper ${entering ? 'is-camera-gliding' : ''}`}>
      <div className="shrine-diorama">
        {/* Z = -140px: Counter-rotating celestial halos + astral eclipse + stone sanctuary arch */}
        <div className="shrine-layer shrine-z-back" aria-hidden="true">
          <div className="shrine-eclipse-glow" />

          {/* Ancient Stone Sanctuary Archway */}
          <svg className="shrine-stone-arch" viewBox="0 0 520 640" fill="none">
            <path
              d="M66 590 V252 C66 118 152 36 260 36 C368 36 454 118 454 252 V590"
              stroke="rgba(240,192,90,0.34)"
              strokeWidth="8"
            />
            <path
              d="M84 590 V256 C84 134 162 56 260 56 C358 56 436 134 436 256 V590"
              stroke="rgba(70,240,210,0.28)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <rect
              x="52"
              y="248"
              width="28"
              height="10"
              fill="#132038"
              stroke="rgba(240,192,90,0.5)"
            />
            <rect
              x="440"
              y="248"
              width="28"
              height="10"
              fill="#132038"
              stroke="rgba(240,192,90,0.5)"
            />
            <polygon
              points="260,14 276,38 260,62 244,38"
              fill="#132038"
              stroke="#F0C05A"
              strokeWidth="1.6"
            />
            <circle cx="260" cy="38" r="4" fill="#46F0D2" />
          </svg>

          {/* Outer Engraved Gold Celestial Halo */}
          <svg className="shrine-halo shrine-halo--gold" viewBox="0 0 460 460" fill="none">
            <circle cx="230" cy="230" r="214" stroke="rgba(240,192,90,0.44)" strokeWidth="1.4" />
            <circle
              cx="230"
              cy="230"
              r="198"
              stroke="rgba(240,192,90,0.3)"
              strokeWidth="1"
              strokeDasharray="3 7"
            />
            <circle cx="230" cy="230" r="176" stroke="rgba(240,192,90,0.22)" strokeWidth="1" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 230 230)`}>
                <line
                  x1="230"
                  y1="10"
                  x2="230"
                  y2="26"
                  stroke="rgba(240,192,90,0.62)"
                  strokeWidth="1.5"
                />
                <polygon points="230,30 234,38 230,46 226,38" fill="rgba(240,192,90,0.5)" />
              </g>
            ))}
          </svg>

          {/* Inner Counter-Rotating Spirit-Aqua Halo */}
          <svg className="shrine-halo shrine-halo--aqua" viewBox="0 0 380 380" fill="none">
            <circle
              cx="190"
              cy="190"
              r="174"
              stroke="rgba(70,240,210,0.42)"
              strokeWidth="1.3"
              strokeDasharray="14 8 3 8"
            />
            <circle cx="190" cy="190" r="152" stroke="rgba(70,240,210,0.22)" strokeWidth="1" />
            <polygon
              points="190,22 335,274 45,274"
              stroke="rgba(240,192,90,0.2)"
              strokeWidth="1"
              fill="none"
            />
            <polygon
              points="190,358 335,106 45,106"
              stroke="rgba(70,240,210,0.2)"
              strokeWidth="1"
              fill="none"
            />
          </svg>
        </div>

        {/* Z = -25px: Levitating craggy sky-island stone altar pedestal beneath character */}
        <div className="shrine-layer shrine-z-pedestal" aria-hidden="true">
          <svg className="shrine-pedestal-svg" viewBox="0 0 540 210" fill="none">
            <defs>
              <linearGradient
                id="altarStoneGrad"
                x1="270"
                y1="18"
                x2="270"
                y2="198"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#182742" />
                <stop offset="52%" stopColor="#0C1526" />
                <stop offset="100%" stopColor="#050811" />
              </linearGradient>
              <radialGradient id="altarTopGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(70,240,210,0.36)" />
                <stop offset="60%" stopColor="rgba(240,192,90,0.16)" />
                <stop offset="100%" stopColor="rgba(5,8,17,0)" />
              </radialGradient>
            </defs>
            <ellipse cx="270" cy="42" rx="206" ry="28" fill="url(#altarTopGlow)" />
            <path
              d="M72 44 L468 44 L444 78 L398 112 L348 164 L298 148 L270 198 L236 152 L188 168 L138 114 L96 78 Z"
              fill="url(#altarStoneGrad)"
              stroke="rgba(240,192,90,0.42)"
              strokeWidth="1.5"
            />
            <ellipse
              cx="270"
              cy="44"
              rx="198"
              ry="18"
              fill="#101D33"
              stroke="#F0C05A"
              strokeWidth="1.6"
            />
            <ellipse
              cx="270"
              cy="44"
              rx="166"
              ry="11"
              fill="none"
              stroke="rgba(70,240,210,0.52)"
              strokeWidth="1.1"
              strokeDasharray="8 6"
            />
            <path
              d="M270 62 L264 112 L270 176 M192 60 L214 108 L194 146 M348 60 L328 106 L342 144"
              stroke="rgba(70,240,210,0.48)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <polygon
              points="34,72 52,62 46,96 28,88"
              fill="#101C31"
              stroke="rgba(240,192,90,0.45)"
            />
            <polygon
              points="506,76 488,64 494,100 512,90"
              fill="#101C31"
              stroke="rgba(70,240,210,0.45)"
            />
          </svg>
        </div>

        {/* Z = -20px: Cursor "Torchlight" Directional Gold/Aqua Rim-Light Aura */}
        <div ref={torchRef} className="shrine-layer shrine-z-torchlight" aria-hidden="true" />

        {/* Z = -15px: Opposite-Shifting Dark Ground Contact Shadow Oval on Stone Altar */}
        <div ref={shadowRef} className="shrine-layer shrine-z-shadow" aria-hidden="true" />

        {/* Z = 0px: Frameless 3D Main Character Portrait */}
        <div className="shrine-layer shrine-z-character">{children}</div>

        {/* Z = +60px: Drifting volumetric shrine mist overlapping character's lower edge */}
        <div className="shrine-layer shrine-z-mist" aria-hidden="true">
          <div className="shrine-mist shrine-mist--one" />
          <div className="shrine-mist shrine-mist--two" />
        </div>

        {/* Z = +95px: Orbiting interactive 3D Waystone hotspot links */}
        <div className="shrine-layer shrine-z-waystones" role="group" aria-label="Realm waystones">
          {WAYSTONES.map((ws) => (
            <a key={ws.id} href={ws.target} className={`waystone-hotspot ${ws.slot}`}>
              <span className="waystone-gem" aria-hidden="true">
                {ws.rune}
              </span>
              <span className="waystone-label">{ws.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
