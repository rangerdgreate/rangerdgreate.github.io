import { useEffect } from 'react'
import type { RefObject } from 'react'

const MOTION_QUERY =
  '(min-width: 1000px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
const MOTION_PROPERTIES = ['rotate-x', 'rotate-y', 'light-x', 'light-y', 'scroll'] as const

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Tilts the portrait toward the cursor and exposes scroll progress through the viewport as
 * CSS custom properties. Desktop + fine pointer + motion allowed only; one on-demand rAF loop,
 * no React renders per frame.
 */
export function usePortraitMotion(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const media = window.matchMedia(MOTION_QUERY)
    let dispose = () => {}

    const configure = () => {
      dispose()
      if (!media.matches) return

      let frame = 0
      let bounds = element.getBoundingClientRect()
      const target = { x: 0, y: 0, scroll: 0 }
      const current = { ...target }

      const animate = () => {
        frame = 0
        let moving = false
        for (const key of ['x', 'y', 'scroll'] as const) {
          const difference = target[key] - current[key]
          current[key] += difference * 0.12
          if (Math.abs(difference) > 0.001) moving = true
          else current[key] = target[key]
        }
        element.style.setProperty('--portrait-rotate-x', `${(-current.y * 5).toFixed(3)}deg`)
        element.style.setProperty('--portrait-rotate-y', `${(current.x * 6).toFixed(3)}deg`)
        element.style.setProperty('--portrait-light-x', `${(50 + current.x * 80).toFixed(2)}%`)
        element.style.setProperty('--portrait-light-y', `${(50 + current.y * 80).toFixed(2)}%`)
        element.style.setProperty('--portrait-scroll', current.scroll.toFixed(4))
        if (moving) frame = window.requestAnimationFrame(animate)
      }
      const request = () => {
        if (!frame) frame = window.requestAnimationFrame(animate)
      }
      const onEnter = () => {
        bounds = element.getBoundingClientRect()
      }
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return
        target.x = clamp((event.clientX - bounds.left) / bounds.width - 0.5, -0.5, 0.5)
        target.y = clamp((event.clientY - bounds.top) / bounds.height - 0.5, -0.5, 0.5)
        request()
      }
      const onLeave = () => {
        target.x = 0
        target.y = 0
        request()
      }
      // 0 when the portrait's top enters the bottom of the viewport, 1 when its bottom leaves the top.
      const onScroll = () => {
        const rect = element.getBoundingClientRect()
        const next = clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0, 1)
        if (target.scroll !== next) {
          target.scroll = next
          request()
        }
      }
      const onResize = () => {
        bounds = element.getBoundingClientRect()
        onScroll()
      }

      element.dataset.motion = 'enabled'
      element.addEventListener('pointerenter', onEnter)
      element.addEventListener('pointermove', onMove)
      element.addEventListener('pointerleave', onLeave)
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onResize)
      onScroll()

      dispose = () => {
        window.cancelAnimationFrame(frame)
        element.removeEventListener('pointerenter', onEnter)
        element.removeEventListener('pointermove', onMove)
        element.removeEventListener('pointerleave', onLeave)
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onResize)
        delete element.dataset.motion
        for (const property of MOTION_PROPERTIES) element.style.removeProperty(`--portrait-${property}`)
      }
    }

    configure()
    media.addEventListener('change', configure)
    return () => {
      dispose()
      media.removeEventListener('change', configure)
    }
  }, [ref])
}
