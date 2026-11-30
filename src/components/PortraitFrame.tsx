import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { usePortraitMotion } from '../hooks/usePortraitMotion'
import { profile } from '../data/profile'

const SRCSET = '/assets/ranger-portrait-640.webp 640w, /assets/ranger-portrait-1122.webp 1122w'
const SIZES = '(max-width: 899px) min(100vw - 2.5rem, 30rem), 26rem'
const ALT = 'Professional portrait of Ranger Aganon F. Wagayen wearing a black collared shirt.'

/**
 * The About portrait loads when it comes near the viewport, not with the first screen: even
 * with loading="lazy", browsers fetched this 138 KB file two screens early, competing with the
 * intro on phone networks. Without JavaScript, the <noscript> copy loads it normally.
 */
const useNearViewportSources = (media: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const root = media.current
    if (!root) return
    const images = [...root.querySelectorAll<HTMLImageElement>('img[data-srcset]')]
    const load = () => {
      for (const image of images) {
        image.sizes = SIZES
        image.srcset = image.dataset.srcset ?? ''
        image.src = image.dataset.src ?? ''
      }
    }
    if (!('IntersectionObserver' in window)) return load()
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        load()
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [media])
}

export function PortraitFrame() {
  const ref = useRef<HTMLElement>(null)
  const media = useRef<HTMLDivElement>(null)
  usePortraitMotion(ref)
  useNearViewportSources(media)
  return (
    <figure ref={ref} className="portrait-composition">
      <div className="portrait-tilt corner-frame">
        <span className="corner-frame__b" aria-hidden="true" />
        <div ref={media} className="portrait-media">
          <img
            className="portrait-photo"
            data-src="/assets/ranger-portrait-640.webp"
            data-srcset={SRCSET}
            alt={ALT}
            width={1122}
            height={1402}
            decoding="async"
          />
          <noscript>
            <img
              className="portrait-photo portrait-photo--static"
              src="/assets/ranger-portrait-640.webp"
              srcSet={SRCSET}
              sizes={SIZES}
              alt={ALT}
              width={1122}
              height={1402}
              loading="lazy"
              decoding="async"
            />
          </noscript>
          {/* X-ray copy: everything right of the scan line. The scroll moves the line
              (--xray-split, 0 = all x-ray, 1 = all photo); 0.5 when motion is off. */}
          <div className="portrait-xray" aria-hidden="true">
            <img
              className="portrait-xray__img"
              data-src="/assets/ranger-portrait-640.webp"
              data-srcset={SRCSET}
              alt=""
              width={1122}
              height={1402}
              decoding="async"
            />
          </div>
        </div>
        <span className="portrait-light" aria-hidden="true" />
      </div>
      <figcaption className="portrait-caption mono">
        {profile.name} · Class of {profile.classOf}
      </figcaption>
    </figure>
  )
}
