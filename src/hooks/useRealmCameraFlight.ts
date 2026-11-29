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

type SectionMetric = {
  el: HTMLElement
  stage: HTMLElement
  top: number
  height: number
}

// 60fps spring-interpolated 3D Z-axis camera flight across realms.
// Toggles pointer-events: auto ONLY on active focal gates near Z = 0,
// and disables pointer-events / visibility on passed or distant gates.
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
        const stage = el.querySelector<HTMLElement>(':scope > .container, :scope > .hero-layout')
        if (stage) {
          stage.style.transform = ''
        }
        el.style.transform = ''
        el.style.visibility = ''
        el.style.pointerEvents = ''
      }
    }

    const configure = () => {
      dispose()
      clearAll()
      if (reducedMedia.matches || !desktopMedia.matches) return

      let metrics: SectionMetric[] = []
      let viewportH = window.innerHeight

      const measure = () => {
        viewportH = window.innerHeight
        const scrollNow = window.scrollY
        metrics = SECTION_IDS.map((id) => {
          const el = document.getElementById(id)
          if (!el) return null
          // Reset transform briefly only if needed? offsetTop is unaffected by CSS transform!
          return {
            el,
            stage: el,
            top: el.offsetTop,
            height: el.offsetHeight,
          }
        }).filter((m): m is SectionMetric => m !== null)
        void scrollNow
      }

      measure()

      let targetY = window.scrollY
      let smoothY = targetY
      let raf = 0

      const applyTransforms = (camY: number) => {
        for (let i = 0; i < metrics.length; i++) {
          const m = metrics[i]
          const relTop = m.top - camY
          const relBottom = relTop + m.height

          if (i === 0) {
            // Hero Shrine (#home): exact Z = 0 at top so Portrait boundingBox is 1:1
            if (relBottom < -80) {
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
              if (p > 0.58) {
                m.el.dataset.gateState = 'passed'
                m.el.style.pointerEvents = 'none'
              } else {
                m.el.dataset.gateState = 'active'
                m.el.style.pointerEvents = 'auto'
              }
            }
            continue
          }

          // Completely off-screen below or above: hide plane so it never blocks clicks
          if (relTop > viewportH * 1.18 || relBottom < -80) {
            m.el.dataset.gateState = 'hidden'
            m.el.style.visibility = 'hidden'
            m.el.style.pointerEvents = 'none'
            m.el.style.transform = ''
            continue
          }

          m.el.style.visibility = 'visible'

          // Approaching from negative Z-space
          if (relTop > viewportH * 0.52) {
            const t = Math.min(
              Math.max((relTop - viewportH * 0.52) / (viewportH * 0.66), 0),
              1,
            )
            const z = -t * 340
            const y = t * 42
            const rx = t * 4
            m.el.style.transform = `perspective(1200px) translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg)`
            if (t > 0.42) {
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
          } else {
            // Active focal gate at Z = 0
            m.el.dataset.gateState = 'active'
            m.el.style.pointerEvents = 'auto'
            m.el.style.transform = 'translate3d(0, 0, 0)'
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

      const onScroll = () => {
        targetY = window.scrollY
        requestTick()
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
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onResize)

      dispose = () => {
        window.cancelAnimationFrame(raf)
        resizeObserver.disconnect()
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
