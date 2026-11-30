import {
  BackSide,
  BoxGeometry,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
} from 'three'
import type { Texture, WebGLRenderer } from 'three'
import type { Theme } from '../features/theme'

type Panel = { color: [number, number, number]; size: [number, number]; position: [number, number, number] }

// A small procedural "studio": softboxes and blue rim strips, rendered once into a PMREM
// environment map so the chrome gets real reflections without downloading an HDR.
// Every light stays below 1.0 so reflections never cross the bloom threshold: bloom is
// reserved for emissive elements (packets, nodes, shield), as the brief asks.
const STUDIOS: Record<Theme, { walls: [number, number, number]; panels: Panel[] }> = {
  dark: {
    walls: [0.012, 0.016, 0.03],
    panels: [
      { color: [0.95, 0.95, 0.98], size: [9, 2.2], position: [0, 9, 2] },
      { color: [0.72, 0.72, 0.76], size: [3, 11], position: [-9, 1, 4] },
      { color: [0.22, 0.4, 0.95], size: [2.2, 11], position: [9, 0, -2] },
      { color: [0.14, 0.28, 0.8], size: [12, 1.2], position: [0, -7, 6] },
      { color: [0.85, 0.85, 0.9], size: [4, 4], position: [3, 3, 9] },
      // Large softbox behind the camera: what the lock's front face mirrors.
      { color: [0.5, 0.52, 0.6], size: [16, 7], position: [0, 0.5, 9] },
    ],
  },
  light: {
    walls: [0.16, 0.17, 0.2],
    panels: [
      { color: [0.95, 0.95, 0.95], size: [12, 3], position: [0, 9, 2] },
      { color: [0.8, 0.8, 0.84], size: [4, 11], position: [-9, 1, 4] },
      { color: [0.5, 0.58, 0.8], size: [3, 11], position: [9, 0, -2] },
      { color: [0.9, 0.9, 0.92], size: [5, 5], position: [3, 3, 9] },
      { color: [0.78, 0.79, 0.83], size: [16, 4], position: [0, 1.5, 9] },
    ],
  },
}

export const createEnvironment = (gl: WebGLRenderer, theme: Theme): Texture => {
  const studio = STUDIOS[theme]
  const scene = new Scene()
  const disposables: { dispose: () => void }[] = []
  const box = new BoxGeometry(20, 20, 20)
  const walls = new MeshBasicMaterial({ color: new Color(...studio.walls), side: BackSide })
  scene.add(new Mesh(box, walls))
  disposables.push(box, walls)
  for (const panel of studio.panels) {
    const geometry = new PlaneGeometry(...panel.size)
    const material = new MeshBasicMaterial({ color: new Color(...panel.color), side: DoubleSide })
    const mesh = new Mesh(geometry, material)
    mesh.position.set(...panel.position)
    mesh.lookAt(0, 0, 0)
    scene.add(mesh)
    disposables.push(geometry, material)
  }
  const pmrem = new PMREMGenerator(gl)
  const texture = pmrem.fromScene(scene, 0.03).texture
  pmrem.dispose()
  for (const item of disposables) item.dispose()
  return texture
}
