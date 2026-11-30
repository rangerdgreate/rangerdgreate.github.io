import { useRef } from 'react'
import { usePortraitMotion } from '../hooks/usePortraitMotion'
import { profile } from '../data/profile'

export function PortraitFrame() {
  const ref = useRef<HTMLElement>(null)
  usePortraitMotion(ref)
  return (
    <figure ref={ref} className="portrait-composition">
      <div className="portrait-tilt corner-frame">
        <span className="corner-frame__b" aria-hidden="true" />
        <img
          className="portrait-photo"
          src="/assets/ranger-portrait-640.webp"
          srcSet="/assets/ranger-portrait-640.webp 640w, /assets/ranger-portrait-1122.webp 1122w"
          sizes="(max-width: 899px) min(100vw - 2.5rem, 30rem), 26rem"
          alt="Professional portrait of Ranger Aganon F. Wagayen wearing a black collared shirt."
          width={1122}
          height={1402}
          loading="lazy"
          decoding="async"
        />
        <span className="portrait-light" aria-hidden="true" />
      </div>
      <figcaption className="portrait-caption mono">
        {profile.name} · Class of {profile.classOf}
      </figcaption>
    </figure>
  )
}
