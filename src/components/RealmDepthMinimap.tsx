import { useEffect, useState } from 'react'

const REALM_STOPS = [
  { id: 'home', code: '00', name: 'Shrine' },
  { id: 'about', code: 'I', name: 'Lore' },
  { id: 'skills', code: 'II', name: 'Arsenal' },
  { id: 'projects', code: 'III', name: 'Quests' },
  { id: 'certifications', code: 'IV', name: 'Seals' },
  { id: 'resume', code: 'V', name: 'Scroll' },
  { id: 'contact', code: 'VI', name: 'Summon' },
] as const

export function RealmDepthMinimap() {
  const [activeId, setActiveId] = useState<string>('home')

  useEffect(() => {
    const sections = REALM_STOPS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    )
    let raf = 0

    const update = () => {
      raf = 0
      let current = 'home'
      for (const sec of sections) {
        if (sec.offsetTop - window.scrollY <= 180) {
          current = sec.id
        }
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 6) {
        current = 'contact'
      }
      setActiveId(current)
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const jumpToRealm = (id: string) => {
    const target = document.getElementById(id)
    if (!target) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const y = id === 'home' ? 0 : Math.max(0, target.offsetTop - 95)
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' })
    setActiveId(id)
  }

  return (
    <aside className="realm-minimap" aria-label="Z-depth realm minimap">
      <div className="minimap-header" aria-hidden="true">
        Z-DEPTH
      </div>
      <div className="minimap-track">
        {REALM_STOPS.map((stop) => {
          const isCurrent = activeId === stop.id
          return (
            <a
              key={stop.id}
              href={`#${stop.id}`}
              className={`minimap-node ${isCurrent ? 'is-active' : ''}`}
              aria-current={isCurrent ? 'location' : undefined}
              onClick={(e) => {
                e.preventDefault()
                jumpToRealm(stop.id)
                window.history.replaceState(null, '', `#${stop.id}`)
              }}
            >
              <span className="minimap-code" aria-hidden="true">
                {stop.code}
              </span>
              <span className="minimap-label">{stop.name}</span>
              <span className="sr-only"> ({stop.id} section)</span>
            </a>
          )
        })}
      </div>
    </aside>
  )
}
