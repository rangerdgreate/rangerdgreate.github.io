import { useEffect, useRef } from 'react'
import { BOOT_DONE_EVENT } from '../boot/bootState'
import { scrambleTo } from '../boot/scramble'
import './decrypt.css'

type DecryptProps = {
  as: 'h1' | 'h2' | 'h3'
  text: string
  id?: string
  className?: string
}

const DURATION_MS = 600

/**
 * Heading that decrypts from scrambled glyphs into its words (600 ms) the first time it comes
 * into view. The real text never leaves the DOM or the accessibility tree: .decrypt__real is
 * only faded while the aria-hidden .decrypt__fx layer shows the scramble on top of it.
 */
export function Decrypt({ as: Tag, text, id, className }: DecryptProps) {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const heading = ref.current
    const fx = heading?.querySelector<HTMLElement>('.decrypt__fx')
    if (!heading || !fx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let observer: IntersectionObserver | null = null

    const play = () => {
      const start = performance.now()
      const seed = Math.floor(Math.random() * 1e6)
      heading.dataset.decrypting = 'true'
      const step = (now: number) => {
        const elapsed = now - start
        const progress = Math.min(1, elapsed / DURATION_MS)
        fx.textContent = progress < 1 ? scrambleTo(text, progress, seed + Math.floor(elapsed / 45)) : ''
        if (progress < 1) frame = window.requestAnimationFrame(step)
        else delete heading.dataset.decrypting
      }
      frame = window.requestAnimationFrame(step)
    }
    const watch = () => {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return
          observer?.disconnect()
          play()
        },
        { threshold: 0.5 },
      )
      observer.observe(heading)
    }

    // The intro's title waits for the boot's doors to open.
    if (document.documentElement.dataset.boot) window.addEventListener(BOOT_DONE_EVENT, watch, { once: true })
    else watch()
    return () => {
      window.cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener(BOOT_DONE_EVENT, watch)
      fx.textContent = ''
      delete heading.dataset.decrypting
    }
  }, [text])

  return (
    <Tag ref={ref} id={id} className={className ? `decrypt ${className}` : 'decrypt'} data-decrypt="">
      <span className="decrypt__real">{text}</span>
      <span className="decrypt__fx" aria-hidden="true" />
    </Tag>
  )
}
