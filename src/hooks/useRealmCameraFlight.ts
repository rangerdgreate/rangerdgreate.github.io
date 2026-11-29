import { useEffect } from 'react'

const SECTION_IDS = [
  'home',
  'about',
  'skills',
  'projects',
  'certifications',
  'resume',
  'contact',
] as const

const SCROLL_PAD_TOP = 95

type SectionMetric = {
  id: (typeof SECTION_IDS)[number]
  el: HTMLElement
  fogVeil: HTMLDivElement | null
  top: number
  height: number
  focalY: number
}

// 60fps spring-interpolated 3D Z-axis camera flight with #060D1B Atmospheric Fog Emergence
// and ~180ms idle Magnetic Focal-Gate Snapping.
export function useRealmCameraFlight() {
  useEffect(() => {
    const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    const desktopMedia = window.matchMedia('(min-width: 769px)')

    let dispose = () => {}

    const clearAll = () => {
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (!el) continue
        delete el.dataset.gateState
        el.style.transform = ''
        el.style.visibility = ''
        el.style.pointerEvents = ''
        const veil = el.querySelector<HTMLElement>(':scope > .realm-fog-veil')
        if (veil) {
          veil.style.opacity = '0'
        }
      }
    }

    const ensureFogVeil = (el: HTMLElement, id: string): HTMLDivElement | null => {
      if (id === 'home') return null
      let veil = el.querySelector<HTMLDivElement>(':scope > .realm-fog-veil')
      if (!veil) {
        veil = document.createElement('div')
        veil.className = 'realm-fog-veil'
        veil.setAttribute('aria-hidden', 'true')
        el.appendChild(veil)
      }
      return veil
    }

    const configure = () => {
      dispose()
      clearAll()
      if (reducedMedia.matches || !desktopMedia.matches) return

      let metrics: SectionMetric[] = []
      let viewportH = window.innerHeight

      const measure = () => {
        viewportH = window.innerHeight
        metrics = SECTION_IDS.map((id, idx) => {
          const el = document.getElementById(id)
          if (!el) return null
          const top = el.offsetTop
          return {
            id,
            el,
            fogVeil: ensureFogVeil(el, id),
            top,
            height: el.offsetHeight,
            focalY: idx === 0 ? 0 : Math.max(0, top - SCROLL_PAD_TOP),
          }
        }).filter((m): m is SectionMetric => m !== null)
      }

      measure()

      let targetY = window.scrollY
      let smoothY = targetY
      let raf = 0
      let snapTimer = 0
      let autoSnapUntil = 0
      let userScrolledRecently = false

      const markUserIntent = () => {
        if (performance.now() < autoSnapUntil) return
        userScrolledRecently = true
      }

      const setFog = (m: SectionMetric, alpha: number) => {
        if (!m.fogVeil) return
        m.fogVeil.style.opacity = alpha > 0.005 ? alpha.toFixed(3) : '0'
      }

      const applyTransforms = (camY: number) => {
        for (let i = 0; i < metrics.length; i++) {
          const m = metrics[i]
          const relTop = m.top - camY
          const relBottom = relTop + m.height

          if (i === 0) {
            // Hero Shrine (#home): exact Z = 0 at top so Portrait boundingBox is 1:1
            if (relBottom < -70) {
              m.el.dataset.gateState = 'hidden'
              m.el.style.visibility = 'hidden'
              m.el.style.pointerEvents = 'none'
              m.el.style.transform = ''
            } else if (camY <= 24) {
              m.el.dataset.gateState = 'active'
              m.el.style.visibility = 'visible'
              m.el.style.pointerEvents = 'auto'
              m.el.style.transform = ''
            } else {
              const p = Math.min(Math.max((camY - 24) / Math.max(m.height * 0.95, 500), 0), 1)
              const z = p * 170
              const y = -p * 26
              m.el.style.visibility = 'visible'
              m.el.style.transform = `perspective(1200px) translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px)`
              if (p > 0.56) {
                m.el.dataset.gateState = 'passed'
                m.el.style.pointerEvents = 'none'
              } else {
                m.el.dataset.gateState = 'active'
                m.el.style.pointerEvents = 'auto'
              }
            }
            continue
          }

          // Completely off-screen below horizon or passed behind camera -> pointer-events:none + visibility:hidden
          if (relTop > viewportH * 0.98 || relBottom < -70) {
            m.el.dataset.gateState = 'hidden'
            m.el.style.visibility = 'hidden'
            m.el.style.pointerEvents = 'none'
            m.el.style.transform = ''
            setFog(m, 0)
            continue
          }

          m.el.style.visibility = 'visible'

          // Approaching from deep negative Z-space, emerging out of #060D1B night-fog veil
          if (relTop > viewportH * 0.48) {
            const t = Math.min(
              Math.max((relTop - viewportH * 0.48) / (viewportH * 0.5), 0),
              1,
            )
            const z = -t * 340
            const y = t * 40
            const rx = t * 4
            m.el.style.transform = `perspective(1200px) translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg)`
            // Deep #060D1B night-fog veil lifts cleanly as gate approaches Z = 0 focus (capped at 0.36 so contrast stays >= 6.8:1)
            setFog(m, t * 0.36)
            if (t > 0.38) {
              m.el.dataset.gateState = 'distant'
              m.el.style.pointerEvents = 'none'
            } else {
              m.el.dataset.gateState = 'active'
              m.el.style.pointerEvents = 'auto'
            }
          } else if (relBottom < viewportH * 0.22) {
            // Passed focal zone -> flies forward past camera into positive Z
            const p = Math.min(
              Math.max((viewportH * 0.22 - relBottom) / (viewportH * 0.32), 0),
              1,
            )
            const z = p * 165
            const y = -p * 28
            m.el.style.transform = `perspective(1200px) translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px)`
            m.el.dataset.gateState = 'passed'
            m.el.style.pointerEvents = 'none'
            setFog(m, p * 0.3)
          } else {
            // Active focal gate settled sharply at Z = 0
            m.el.dataset.gateState = 'active'
            m.el.style.pointerEvents = 'auto'
            m.el.style.transform = 'translate3d(0, 0, 0)'
            setFog(m, 0)
          }
        }
      }

      const animate = () => {
        raf = 0
        const diff = targetY - smoothY
        if (Math.abs(diff) > 0.35) {
          smoothY += diff * 0.14
          applyTransforms(smoothY)
          raf = window.requestAnimationFrame(animate)
        } else {
          smoothY = targetY
          applyTransforms(smoothY)
        }
      }

      const requestTick = () => {
        if (!raf) raf = window.requestAnimationFrame(animate)
      }

      // Magnetic Focal-Gate Snapping (~180ms idle debounce within ±28% of a gate's Z = 0 focal stop)
      const checkMagneticSnap = () => {
        if (!userScrolledRecently) return
        userScrolledRecently = false
        if (performance.now() < autoSnapUntil) return
        if (document.querySelector('dialog[open]')) return

        const currentScroll = window.scrollY
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight
        if (currentScroll <= 2 || currentScroll >= maxScroll - 6) return

        const captureZone = Math.min(viewportH * 0.28, 250)
        let bestFocal: number | null = null
        let bestDist = Infinity

        for (const m of metrics) {
          const dist = Math.abs(currentScroll - m.focalY)
          if (dist > 4 && dist <= captureZone && dist < bestDist) {
            bestDist = dist
            bestFocal = m.focalY
          }
        }

        if (bestFocal !== null) {
          autoSnapUntil = performance.now() + 620
          window.scrollTo({ top: bestFocal, behavior: 'smooth' })
        }
      }

      const onScroll = () => {
        targetY = window.scrollY
        requestTick()
        window.clearTimeout(snapTimer)
        if (userScrolledRecently && performance.now() >= autoSnapUntil) {
          snapTimer = window.setTimeout(checkMagneticSnap, 180)
        }
      }

      const onResize = () => {
        measure()
        targetY = window.scrollY
        requestTick()
      }

      const resizeObserver = new ResizeObserver(() => {
        measure()
        requestTick()
      })
      const mainEl = document.getElementById('main')
      if (mainEl) resizeObserver.observe(mainEl)

      applyTransforms(smoothY)
      window.addEventListener('wheel', markUserIntent, { passive: true })
      window.addEventListener('touchmove', markUserIntent, { passive: true })
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onResize)

      dispose = () => {
        window.cancelAnimationFrame(raf)
        window.clearTimeout(snapTimer)
        resizeObserver.disconnect()
        window.removeEventListener('wheel', markUserIntent)
        window.removeEventListener('touchmove', markUserIntent)
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onResize)
        clearAll()
      }
    }

    configure()
    reducedMedia.addEventListener('change', configure)
    desktopMedia.addEventListener('change', configure)

    return () => {
      dispose()
      reducedMedia.removeEventListener('change', configure)
      desktopMedia.removeEventListener('change', configure)
    }
  }, [])
}
