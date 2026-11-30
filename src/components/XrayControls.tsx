import { useEffect, useRef } from 'react'
import { ownsKeys, setXray, toggleXray, useXray } from '../features/xray'
import './xray.css'

const isSpace = (event: KeyboardEvent) => event.code === 'Space' || event.key === ' '

/** Stagger each visible annotation so it appears as the scan line passes over it. */
const timeNotes = () => {
  for (const note of document.querySelectorAll<HTMLElement>('.xray-note')) {
    const top = note.getBoundingClientRect().top / window.innerHeight
    note.style.setProperty('--xray-delay', `${Math.round(Math.min(1, Math.max(0, top)) * 600)}ms`)
  }
}

/**
 * Hold Space (or press the x-ray toggle) to see the page's x-ray: a scan line sweeps down,
 * a blueprint film follows it, annotations appear and the 3D objects turn into glowing shells.
 */
export function XrayControls() {
  const on = useXray()
  const held = useRef(false)

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (!isSpace(event) || event.ctrlKey || event.metaKey || event.altKey || ownsKeys(event.target)) return
      if (document.documentElement.classList.contains('modal-open')) return
      event.preventDefault() // Space would otherwise scroll the page.
      if (event.repeat || held.current) return
      held.current = true
      timeNotes()
      setXray(true)
    }
    const up = (event: KeyboardEvent) => {
      if (!isSpace(event) || !held.current) return
      held.current = false
      setXray(false)
    }
    const release = () => {
      if (!held.current) return
      held.current = false
      setXray(false)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', release)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', release)
    }
  }, [])

  return (
    <>
      <div className="xray-film" aria-hidden="true" />
      <div className="xray-scan" aria-hidden="true" />
      <button
        type="button"
        className="xray-fab"
        aria-pressed={on}
        onClick={() => {
          timeNotes()
          toggleXray()
        }}
      >
        x-ray<span className="sr-only"> mode</span>
      </button>
      <p className="sr-only" role="status">
        {on ? 'X-ray mode on: annotations shown' : ''}
      </p>
    </>
  )
}

/** The nav pill: the same toggle for pointer and keyboard users. */
export function XrayToggle() {
  const on = useXray()
  return (
    <button
      type="button"
      className="xray-hint mono"
      aria-pressed={on}
      onClick={() => {
        timeNotes()
        toggleXray()
      }}
    >
      hold SPACE · x-ray
    </button>
  )
}
