import { useEffect, useState } from 'react'
import { nav } from '../data/profile'
import type { NavId } from '../data/profile'
import { PauseToggle } from './PauseToggle'
import { ResumeButton } from './ResumeButton'
import { ThemeToggle } from './ThemeToggle'
import { XrayToggle } from './XrayControls'
import './site-header.css'

// Sections that light up a nav item even though they have no nav link of their own.
const SECTION_TO_NAV: Record<string, NavId> = {
  about: 'about',
  work: 'work',
  demos: 'work',
  experience: 'experience',
  tools: 'experience',
  proof: 'proof',
  contact: 'contact',
}

const useActiveSection = (enabled: boolean) => {
  const [active, setActive] = useState<NavId | null>(null)
  useEffect(() => {
    if (!enabled) return
    const sections = Object.keys(SECTION_TO_NAV)
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    let frame = 0
    const update = () => {
      frame = 0
      let current: NavId | null = null
      for (const section of sections)
        if (section.getBoundingClientRect().top <= 150) current = SECTION_TO_NAV[section.id] ?? current
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      setActive(atBottom ? 'contact' : current)
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', schedule)
    update()
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', schedule)
    }
  }, [enabled])
  return active
}

/** `linkBase` is '' on the home page and '/' elsewhere, so section links work from any route. */
export function SiteHeader({ linkBase }: { linkBase: '' | '/' }) {
  const [open, setOpen] = useState(false)
  const active = useActiveSection(linkBase === '')

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      document.getElementById('menu-toggle')?.focus()
    }
    const desktop = window.matchMedia('(min-width: 1000px)')
    const onDesktop = () => {
      if (desktop.matches) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onDesktop)
    return () => {
      window.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onDesktop)
    }
  }, [open])

  return (
    <header className="site-header">
      <div className="site-header__bar">
        <a className="brand" href={`${linkBase}#intro`} onClick={() => setOpen(false)}>
          <span aria-hidden="true">R · W</span>
          <span className="sr-only">Ranger Wagayen, home</span>
        </a>
        <nav id="main-navigation" className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          <ul className="main-nav__links">
            {nav.map((item) => (
              <li key={item.id}>
                <a
                  href={`${linkBase}#${item.id}`}
                  aria-current={active === item.id ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span className="roman" aria-hidden="true">
                    {item.roman}
                  </span>{' '}
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="main-nav__tools">
            <PauseToggle />
            <XrayToggle />
            <ResumeButton />
          </div>
        </nav>
        <ThemeToggle />
        <button
          id="menu-toggle"
          type="button"
          className="menu-toggle"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="main-navigation"
          onClick={() => setOpen(!open)}
        >
          <span className="menu-toggle__bars" aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
