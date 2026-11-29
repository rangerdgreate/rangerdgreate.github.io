import { useEffect, useRef } from 'react'

type Mote = {
  x: number
  y: number
  z: number
  size: number
  speedY: number
  color: string
  alpha: number
}

const COLORS = ['#F0C05A', '#46F0D2', '#F7F1E3', '#FF7E55']

export function StarfieldWarpCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const leftDofRef = useRef<HTMLDivElement>(null)
  const rightDofRef = useRef<HTMLDivElement>(null)
  const archRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    const desktopMedia = window.matchMedia('(min-width: 769px)')

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const motes: Mote[] = Array.from({ length: 76 }, (_, i) => ({
      x: (((i * 137.5) % 100) / 100 - 0.5) * 2,
      y: (((i * 293.7) % 100) / 100 - 0.5) * 2,
      z: ((i * 61.3) % 100) / 100,
      size: 0.9 + (i % 4) * 0.55,
      speedY: 0.00045 + (i % 5) * 0.00018,
      color: COLORS[i % COLORS.length],
      alpha: 0.28 + (i % 5) * 0.12,
    }))

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const drawFrame = (warp: number) => {
      ctx.clearRect(0, 0, width, height)
      const cx = width * 0.5
      const cy = height * 0.45
      const absWarp = Math.min(Math.abs(warp), 42)

      for (const m of motes) {
        const depth = 0.22 + m.z * 0.95
        const sx = cx + (m.x * width * 0.58) / depth
        const sy = cy + (m.y * height * 0.58) / depth
        if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue

        const radius = Math.max(0.7, m.size * (1.25 - m.z * 0.65))
        ctx.globalAlpha = m.alpha * (1 - m.z * 0.45)

        if (absWarp > 1.2) {
          const dx = (sx - cx) * 0.045 * (absWarp / 14)
          const dy = (sy - cy) * 0.045 * (absWarp / 14) + Math.sign(warp) * absWarp * 0.55
          ctx.strokeStyle = m.color
          ctx.lineWidth = radius * 1.15
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(sx, sy)
          ctx.lineTo(sx - dx, sy - dy)
          ctx.stroke()
        } else {
          ctx.fillStyle = m.color
          ctx.beginPath()
          ctx.arc(sx, sy, radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    const resetFlightDecor = () => {
      if (leftDofRef.current) {
        leftDofRef.current.style.transform = ''
        leftDofRef.current.style.opacity = ''
      }
      if (rightDofRef.current) {
        rightDofRef.current.style.transform = ''
        rightDofRef.current.style.opacity = ''
      }
      for (const arch of archRefs.current) {
        if (arch) {
          arch.style.transform = ''
          arch.style.opacity = '0'
        }
      }
    }

    let rafId = 0
    let disposeLoop = () => {}

    const configure = () => {
      disposeLoop()
      resize()

      if (reducedMedia.matches || !desktopMedia.matches) {
        resetFlightDecor()
        drawFrame(0)
        const onStaticResize = () => {
          resize()
          drawFrame(0)
        }
        window.addEventListener('resize', onStaticResize)
        disposeLoop = () => {
          window.removeEventListener('resize', onStaticResize)
        }
        return
      }

      let targetScroll = window.scrollY
      let smoothScroll = targetScroll

      const onScroll = () => {
        targetScroll = window.scrollY
      }

      const tick = () => {
        const delta = targetScroll - smoothScroll
        smoothScroll += delta * 0.1
        const velocity = delta * 0.32

        for (const m of motes) {
          m.y -= m.speedY + velocity * 0.00018
          m.z -= velocity * 0.00045
          if (m.y < -1.1) m.y = 1.1
          if (m.y > 1.1) m.y = -1.1
          if (m.z < 0.02) m.z += 0.96
          if (m.z > 0.98) m.z -= 0.96
        }

        drawFrame(velocity)

        // Z = +200px Pre-softened foreground cliff/petal DoF silhouettes part outward & rush past lens
        const dofProgress = Math.min(Math.max(smoothScroll / 580, 0), 1)
        const dofOpacity = String(Math.max(0, 1 - dofProgress * 1.12))
        const zDepth = 200 + dofProgress * 260
        if (leftDofRef.current) {
          leftDofRef.current.style.transform = `translate3d(${(-dofProgress * 280).toFixed(1)}px, ${(dofProgress * 32).toFixed(1)}px, ${zDepth.toFixed(1)}px)`
          leftDofRef.current.style.opacity = dofOpacity
        }
        if (rightDofRef.current) {
          rightDofRef.current.style.transform = `translate3d(${(dofProgress * 280).toFixed(1)}px, ${(dofProgress * 32).toFixed(1)}px, ${zDepth.toFixed(1)}px)`
          rightDofRef.current.style.opacity = dofOpacity
        }

        // Repeating 3D stone sanctuary corridor arches flying past along Z
        const cycleSpan = 1350
        const baseTravel = smoothScroll * 0.95
        archRefs.current.forEach((arch, idx) => {
          if (!arch) return
          if (smoothScroll < 90) {
            arch.style.opacity = '0'
            return
          }
          const phase = ((baseTravel + idx * (cycleSpan / 3)) % cycleSpan) / cycleSpan
          const z = -1200 + phase * 1460
          const fadeIn = Math.min(phase * 3.2, 1)
          const fadeOut = Math.min((1 - phase) * 4.2, 1)
          const gateFade = Math.min((smoothScroll - 90) / 220, 1)
          const alpha = Math.max(0, fadeIn * fadeOut * gateFade * 0.34)
          arch.style.transform = `translate3d(-50%, -50%, ${z.toFixed(1)}px)`
          arch.style.opacity = alpha.toFixed(3)
        })

        rafId = window.requestAnimationFrame(tick)
      }

      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', resize)
      rafId = window.requestAnimationFrame(tick)

      disposeLoop = () => {
        window.cancelAnimationFrame(rafId)
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', resize)
      }
    }

    configure()
    reducedMedia.addEventListener('change', configure)
    desktopMedia.addEventListener('change', configure)

    return () => {
      disposeLoop()
      reducedMedia.removeEventListener('change', configure)
      desktopMedia.removeEventListener('change', configure)
    }
  }, [])

  return (
    <div className="world-flight-backdrop" aria-hidden="true">
      <canvas ref={canvasRef} className="starfield-warp-canvas" />

      {/* 3D Corridor Stone Archways */}
      <div className="corridor-arches-stage">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            ref={(el) => {
              archRefs.current[idx] = el
            }}
            className="corridor-stone-arch"
          >
            <svg viewBox="0 0 1000 720" fill="none" preserveAspectRatio="none">
              <path
                d="M70 710 V270 C70 110 250 32 500 32 C750 32 930 110 930 270 V710"
                stroke="rgba(240,192,90,0.45)"
                strokeWidth="2"
              />
              <path
                d="M96 710 V278 C96 135 268 58 500 58 C732 58 904 135 904 278 V710"
                stroke="rgba(70,240,210,0.28)"
                strokeWidth="1"
                strokeDasharray="8 8"
              />
              <polygon points="500,14 514,32 500,50 486,32" fill="rgba(240,192,90,0.55)" />
            </svg>
          </div>
        ))}
      </div>

      {/* Z = +200px Pre-Softened Foreground Cliff & Petal Depth-of-Field Silhouettes (Soft SVG Gradients, ZERO CSS filter:blur()) */}
      <div className="foreground-silhouettes-stage">
        <div ref={leftDofRef} className="fg-silhouette fg-silhouette--left">
          <svg viewBox="0 0 240 900" fill="none" preserveAspectRatio="none">
            <defs>
              <linearGradient id="dofCliffLeft" x1="0" y1="0" x2="210" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#03060E" stopOpacity="0.96" />
                <stop offset="56%" stopColor="#050A17" stopOpacity="0.72" />
                <stop offset="84%" stopColor="#0B1528" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0B1528" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="dofPetalGoldL" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F0C05A" stopOpacity="0.45" />
                <stop offset="55%" stopColor="#F0C05A" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#F0C05A" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="dofPetalAquaL" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#46F0D2" stopOpacity="0.38" />
                <stop offset="55%" stopColor="#46F0D2" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#46F0D2" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M0 0 H168 L142 56 H108 V292 L148 364 L118 524 L172 680 L212 900 H0 Z"
              fill="url(#dofCliffLeft)"
            />
            <ellipse cx="148" cy="186" rx="28" ry="14" transform="rotate(-28 148 186)" fill="url(#dofPetalGoldL)" />
            <ellipse cx="122" cy="458" rx="22" ry="11" transform="rotate(22 122 458)" fill="url(#dofPetalAquaL)" />
            <ellipse cx="166" cy="712" rx="30" ry="15" transform="rotate(-18 166 712)" fill="url(#dofPetalGoldL)" />
          </svg>
        </div>

        <div ref={rightDofRef} className="fg-silhouette fg-silhouette--right">
          <svg viewBox="0 0 240 900" fill="none" preserveAspectRatio="none">
            <defs>
              <linearGradient id="dofCliffRight" x1="240" y1="0" x2="30" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#03060E" stopOpacity="0.96" />
                <stop offset="56%" stopColor="#050A17" stopOpacity="0.72" />
                <stop offset="84%" stopColor="#0B1528" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0B1528" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="dofPetalGoldR" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F0C05A" stopOpacity="0.42" />
                <stop offset="55%" stopColor="#F0C05A" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#F0C05A" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="dofPetalAquaR" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#46F0D2" stopOpacity="0.4" />
                <stop offset="55%" stopColor="#46F0D2" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#46F0D2" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M240 0 H72 L98 56 H132 V292 L92 364 L122 524 L68 680 L28 900 H240 Z"
              fill="url(#dofCliffRight)"
            />
            <ellipse cx="94" cy="224" rx="26" ry="13" transform="rotate(26 94 224)" fill="url(#dofPetalAquaR)" />
            <ellipse cx="116" cy="512" rx="24" ry="12" transform="rotate(-24 116 512)" fill="url(#dofPetalGoldR)" />
            <ellipse cx="78" cy="748" rx="28" ry="14" transform="rotate(16 78 748)" fill="url(#dofPetalAquaR)" />
          </svg>
        </div>
      </div>
    </div>
  )
}
