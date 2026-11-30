import { useEffect } from 'react'
import type { RefObject } from 'react'

const TILT_QUERY = '(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
const clamp = (value: number) => Math.min(1, Math.max(-1, value))

/**
 * Tilts an element toward the cursor (desktop, fine pointer, motion allowed) through the
 * --card-rx / --card-ry custom properties. One on-demand rAF loop; no React renders.
 */
export function useTilt(ref: RefObject<HTMLElement | null>, maxDegrees = 6) {
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const media = window.matchMedia(TILT_QUERY)
    let dispose = () => {}

    const configure = () => {
      dispose()
      if (!media.matches) return
      let frame = 0
      let bounds = element.getBoundingClientRect()
      const target = { x: 0, y: 0 }
      const current = { x: 0, y: 0 }

      const animate = () => {
        frame = 0
        current.x += (target.x - current.x) * 0.15
        current.y += (target.y - current.y) * 0.15
        element.style.setProperty('--card-rx', `${(-current.y * maxDegrees).toFixed(2)}deg`)
        element.style.setProperty('--card-ry', `${(current.x * maxDegrees).toFixed(2)}deg`)
        if (Math.abs(target.x - current.x) > 0.002 || Math.abs(target.y - current.y) > 0.002)
          frame = window.requestAnimationFrame(animate)
      }
      const request = () => {
        if (!frame) frame = window.requestAnimationFrame(animate)
      }
      const onEnter = () => {
        bounds = element.getBoundingClientRect()
      }
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return
        target.x = clamp(((event.clientX - bounds.left) / bounds.width - 0.5) * 2)
        target.y = clamp(((event.clientY - bounds.top) / bounds.height - 0.5) * 2)
        request()
      }
      const onLeave = () => {
        target.x = 0
        target.y = 0
        request()
      }

      element.dataset.tilt = 'on'
      element.addEventListener('pointerenter', onEnter)
      element.addEventListener('pointermove', onMove)
      element.addEventListener('pointerleave', onLeave)
      dispose = () => {
        window.cancelAnimationFrame(frame)
        element.removeEventListener('pointerenter', onEnter)
        element.removeEventListener('pointermove', onMove)
        element.removeEventListener('pointerleave', onLeave)
        delete element.dataset.tilt
        element.style.removeProperty('--card-rx')
        element.style.removeProperty('--card-ry')
      }
    }

    configure()
    media.addEventListener('change', configure)
    return () => {
      dispose()
      media.removeEventListener('change', configure)
    }
  }, [ref, maxDegrees])
}
