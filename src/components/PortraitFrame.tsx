import { useRef } from 'react'
import { usePortraitMotion } from '../hooks/usePortraitMotion'
import { profile } from '../data/profile'

const SRCSET = '/assets/ranger-portrait-640.webp 640w, /assets/ranger-portrait-1122.webp 1122w'
const SIZES = '(max-width: 899px) min(100vw - 2.5rem, 30rem), 26rem'

export function PortraitFrame() {
  const ref = useRef<HTMLElement>(null)
  usePortraitMotion(ref)
  return (
    <figure ref={ref} className="portrait-composition">
      <div className="portrait-tilt corner-frame">
        <span className="corner-frame__b" aria-hidden="true" />
        <div className="portrait-media">
          <img
            className="portrait-photo"
            src="/assets/ranger-portrait-640.webp"
            srcSet={SRCSET}
            sizes={SIZES}
            alt="Professional portrait of Ranger Aganon F. Wagayen wearing a black collared shirt."
            width={1122}
            height={1402}
            loading="lazy"
            decoding="async"
          />
          {/* X-ray copy: everything right of the scan line. The scroll moves the line
              (--xray-split, 0 = all x-ray, 1 = all photo); 0.5 when motion is off. */}
          <div className="portrait-xray" aria-hidden="true">
            <img
              className="portrait-xray__img"
              src="/assets/ranger-portrait-640.webp"
              srcSet={SRCSET}
              sizes={SIZES}
              alt=""
              width={1122}
              height={1402}
              loading="lazy"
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
