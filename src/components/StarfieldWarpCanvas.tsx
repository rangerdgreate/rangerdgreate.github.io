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
  const leftCliffRef = useRef<HTMLDivElement>(null)
  const rightCliffRef = useRef<HTMLDivElement>(null)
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

    const motes: Mote[] = Array.from({ length: 72 }, (_, i) => ({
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

        const radius = Math.max(0.7, (m.size * (1.25 - m.z * 0.65)))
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
      if (leftCliffRef.current) {
        leftCliffRef.current.style.transform = ''
        leftCliffRef.current.style.opacity = ''
      }
      if (rightCliffRef.current) {
        rightCliffRef.current.style.transform = ''
        rightCliffRef.current.style.opacity = ''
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

        // Foreground cliff/torii silhouettes part outward & fly past camera lens
        const cliffProgress = Math.min(Math.max(smoothScroll / 620, 0), 1)
        const cliffOpacity = String(Math.max(0, 1 - cliffProgress * 1.15))
        if (leftCliffRef.current) {
          leftCliffRef.current.style.transform = `translate3d(${-cliffProgress * 260}px, ${cliffProgress * 36}px, ${cliffProgress * 310}px) scale(${1 + cliffProgress * 0.28})`
          leftCliffRef.current.style.opacity = cliffOpacity
        }
        if (rightCliffRef.current) {
          rightCliffRef.current.style.transform = `translate3d(${cliffProgress * 260}px, ${cliffProgress * 36}px, ${cliffProgress * 310}px) scale(${1 + cliffProgress * 0.28})`
          rightCliffRef.current.style.opacity = cliffOpacity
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
          // phase 0 = far (-1200px), phase 1 = past camera (+260px)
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

      {/* Foreground Craggy Cliff & Sanctuary Torii Silhouettes */}
      <div className="foreground-silhouettes-stage">
        <div ref={leftCliffRef} className="fg-silhouette fg-silhouette--left">
          <svg viewBox="0 0 220 900" fill="none" preserveAspectRatio="none">
            <path
              d="M0 0 H148 L128 42 H98 V295 L134 360 L108 520 L156 675 L192 900 H0 Z"
              fill="#03060E"
            />
            <path
              d="M148 0 L128 42 H98 V295 L134 360 L108 520 L156 675 L192 900"
              stroke="rgba(240,192,90,0.24)"
              strokeWidth="1.5"
            />
          </svg>
        </div>
        <div ref={rightCliffRef} className="fg-silhouette fg-silhouette--right">
          <svg viewBox="0 0 220 900" fill="none" preserveAspectRatio="none">
            <path
              d="M220 0 H72 L92 42 H122 V295 L86 360 L112 520 L64 675 L28 900 H220 Z"
              fill="#03060E"
            />
            <path
              d="M72 0 L92 42 H122 V295 L86 360 L112 520 L64 675 L28 900"
              stroke="rgba(70,240,210,0.22)"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}
