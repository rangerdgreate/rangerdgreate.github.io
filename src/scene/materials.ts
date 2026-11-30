import { Color, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial } from 'three'
import type { Theme } from '../features/theme'

/** Polished chrome at night ("red team"); brushed steel by day ("blue team"). */
export const createChrome = () =>
  new MeshPhysicalMaterial({ color: '#f1f4f9', metalness: 1, roughness: 0.14, clearcoat: 0.6, clearcoatRoughness: 0.12 })

export const applyChromeTheme = (material: MeshPhysicalMaterial, theme: Theme) => {
  if (theme === 'light') {
    material.color.set('#c9ced6')
    material.roughness = 0.36
    material.anisotropy = 0.7
    material.clearcoat = 0.2
    material.envMapIntensity = 1
  } else {
    material.color.set('#f1f4f9')
    material.roughness = 0.14
    material.anisotropy = 0
    material.clearcoat = 0.6
    material.envMapIntensity = 1
  }
  material.needsUpdate = true
}

export const createKeyholeMaterial = () => new MeshStandardMaterial({ color: '#020306', roughness: 0.45, metalness: 0.2 })

/** Unlit HDR colours (> 1) are what the bloom pass picks up; everything else stays crisp. */
export const createGlow = (r: number, g: number, b: number, opacity = 1) =>
  new MeshBasicMaterial({ color: new Color(r, g, b), toneMapped: false, transparent: opacity < 1, opacity })

export const PALETTE = {
  cyan: [0.35, 1.6, 1.5] as const,
  blue: [0.5, 0.85, 2.6] as const,
  red: [3.2, 0.35, 0.45] as const,
}

export type GlowName = keyof typeof PALETTE

// Glow only reads on a dark sky; by day the same signals are drawn as ink (no bloom).
const DAY_PALETTE: Record<GlowName, string> = { cyan: '#086A63', blue: '#2A52C9', red: '#B01C30' }

export const setGlowColor = (material: MeshBasicMaterial, name: GlowName, theme: Theme) => {
  if (theme === 'light') material.color.set(DAY_PALETTE[name])
  else {
    const [r, g, b] = PALETTE[name]
    material.color.setRGB(r, g, b)
  }
}
