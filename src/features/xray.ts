import { useSyncExternalStore } from 'react'

export const XRAY_EVENT = 'rw:xray'

let on = false

/** X-ray mode: `html[data-xray="on"]` drives the CSS; the 3D scene listens for XRAY_EVENT. */
export const setXray = (next: boolean) => {
  if (next === on) return
  on = next
  if (on) document.documentElement.dataset.xray = 'on'
  else delete document.documentElement.dataset.xray
  window.dispatchEvent(new CustomEvent<boolean>(XRAY_EVENT, { detail: on }))
}

export const toggleXray = () => setXray(!on)

const subscribe = (onChange: () => void) => {
  window.addEventListener(XRAY_EVENT, onChange)
  return () => window.removeEventListener(XRAY_EVENT, onChange)
}

export const useXray = () => useSyncExternalStore(subscribe, () => on, () => false)

/**
 * Space belongs to the focused element here, never to x-ray: text fields type it, buttons and
 * links are pressed by it, and an open dialog keeps its own keys.
 */
export const ownsKeys = (target: EventTarget | null) =>
  target instanceof Element &&
  Boolean(target.closest('input, textarea, select, button, a[href], [contenteditable=""], [contenteditable="true"], dialog[open]'))

/** Fields where typed characters are text (a tilde is a tilde). Buttons and links don't type. */
export const isTextEntry = (target: EventTarget | null) =>
  target instanceof Element &&
  Boolean(target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], dialog[open]'))
