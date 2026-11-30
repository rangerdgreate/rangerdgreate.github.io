import { parsePortraitPoints } from './points'
import type { PortraitPoints } from './points'

let webglAvailable: boolean | null = null

/** True when the browser can create a WebGL context. The probe context is released straight away. */
export const hasWebGL = (): boolean => {
  if (webglAvailable !== null) return webglAvailable
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    webglAvailable = Boolean(context)
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webglAvailable = false
  }
  return webglAvailable
}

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
