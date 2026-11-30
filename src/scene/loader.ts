import { parsePortraitPoints } from './points'
import type { PortraitPoints } from './points'

/**
 * True when the browser has the WebGL API. Deliberately cheap: creating a probe context cost a
 * 141 ms long task during hydration (and a second context later). If the real context then
 * can't be created (WebGL disabled, blocklisted GPU), the scene's error boundary falls back to
 * the poster.
 */
export const hasWebGL = (): boolean =>
  typeof window.WebGL2RenderingContext !== 'undefined' || typeof window.WebGLRenderingContext !== 'undefined'

/** The 3D scene only loads when motion is allowed and WebGL works; otherwise posters stay. */
export const sceneSupported = () =>
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches && hasWebGL()

let stageModule: Promise<typeof import('./Stage')> | null = null
export const loadSceneModule = () => (stageModule ??= import('./Stage'))

let portraitPoints: Promise<PortraitPoints> | null = null
export const loadPortraitPoints = () =>
  (portraitPoints ??= fetch('/assets/portrait-points.bin')
    .then((response) => {
      if (!response.ok) throw new Error(`portrait points: HTTP ${response.status}`)
      return response.arrayBuffer()
    })
    .then(parsePortraitPoints))
