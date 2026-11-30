import { useSyncExternalStore } from 'react'

// A site-wide "pause animations" switch (WCAG 2.2.2: anything that moves on its own for more
// than five seconds needs a way to stop it). The head script applies a saved choice before the
// first paint; CSS pauses looping animations; the 3D scene only redraws when you scroll.
const STORAGE_KEY = 'rw.paused'
export const PAUSE_EVENT = 'rw:paused'

export const readPaused = () => document.documentElement.dataset.paused === 'on'

export const setPaused = (paused: boolean) => {
  if (paused) document.documentElement.dataset.paused = 'on'
  else delete document.documentElement.dataset.paused
  try {
    if (paused) localStorage.setItem(STORAGE_KEY, 'on')
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage blocked: the choice still holds for this page.
  }
  window.dispatchEvent(new CustomEvent<boolean>(PAUSE_EVENT, { detail: paused }))
}

const subscribe = (onChange: () => void) => {
  window.addEventListener(PAUSE_EVENT, onChange)
  return () => window.removeEventListener(PAUSE_EVENT, onChange)
}

export const usePaused = () => useSyncExternalStore(subscribe, readPaused, () => false)
