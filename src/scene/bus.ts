import type { Theme } from '../features/theme'
import type { QualityLevel } from './quality'

export type SceneEvent =
  | 'attack-blocked'
  | 'portrait-assembling'
  | 'portrait-assembled'
  | 'ready'
  | 'theme'
  | 'visibility'
  | 'scroll'

/**
 * Plain mutable state shared by the page (main bundle) and the WebGL scene (lazy chunk).
 * The page writes inputs, the scene reads them every frame; nothing here causes React renders.
 */
export type SceneBus = {
  /** 0 at the intro, 1 when the lock section is centred; px scrolled past that point. */
  camera: { t: number; pastLockPx: number }
  /** 0..1 how far the portrait particles have streamed toward the network. */
  scatter: number
  /** Pointer in normalized device coordinates; `active` while a mouse is over the page. */
  pointer: { x: number; y: number; active: boolean }
  /** Accumulated drag rotation for the lock scene, in radians. */
  orbit: { yaw: number; pitch: number }
  /** Set when the portrait may assemble (after the boot, or straight away without one). */
  assemble: boolean
  /** Which 3D sections are on screen. */
  visible: { intro: boolean; lock: boolean }
  theme: Theme
  xray: number
  redTeam: number
  quality: QualityLevel | null
  /** The WebGL context was lost; stop rendering and show posters. */
  lost: boolean
  /** "Pause animations" is on: render only when the page scrolls. */
  paused: boolean
  on: (event: SceneEvent, listener: () => void) => () => void
  emit: (event: SceneEvent) => void
}

export const createSceneBus = (theme: Theme, assemble: boolean): SceneBus => {
  const listeners = new Map<SceneEvent, Set<() => void>>()
  return {
    camera: { t: 0, pastLockPx: 0 },
    scatter: 0,
    pointer: { x: 0, y: 0, active: false },
    orbit: { yaw: 0, pitch: 0 },
    assemble,
    visible: { intro: true, lock: false },
    theme,
    xray: 0,
    redTeam: 0,
    quality: null,
    lost: false,
    paused: false,
    on: (event, listener) => {
      const set = listeners.get(event) ?? new Set()
      set.add(listener)
      listeners.set(event, set)
      return () => set.delete(listener)
    },
    emit: (event) => listeners.get(event)?.forEach((listener) => listener()),
  }
}
