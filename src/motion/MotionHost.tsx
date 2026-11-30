import { useEffect } from 'react'
import { whenIdle } from '../features/idle'

const REDUCED = '(prefers-reduced-motion: reduce)'

/**
 * Loads the motion runtime (GSAP, ScrollTrigger, Lenis) after first paint, only when motion is
 * allowed, and tears it down if the visitor switches to reduced motion. Renders nothing.
 */
export function MotionHost() {
  useEffect(() => {
    const media = window.matchMedia(REDUCED)
    let stop: (() => void) | null = null
    let cancelled = false
    const start = () => {
      if (media.matches || stop) return
      import('./motion')
        .then((runtime) => {
          if (!cancelled && !media.matches && !stop) stop = runtime.startMotion()
        })
        .catch(() => {
          // Without the runtime the page simply scrolls natively; every effect has a static state.
        })
    }
    const onChange = () => {
      if (media.matches) {
        stop?.()
        stop = null
      } else start()
    }
    whenIdle(start)
    media.addEventListener('change', onChange)
    return () => {
      cancelled = true
      media.removeEventListener('change', onChange)
      stop?.()
    }
  }, [])
  return null
}
