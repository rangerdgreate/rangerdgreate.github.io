import { AdditiveBlending, Color, DoubleSide, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, ShaderMaterial } from 'three'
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

/**
 * X-ray shell: a see-through fresnel glow (bright at grazing angles, faint face-on). HDR blue,
 * so the bloom pass picks it up. Works on plain and instanced meshes.
 */
export const createXrayShell = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
    toneMapped: false,
    uniforms: { uOpacity: { value: 0 }, uColor: { value: new Color(0.45, 0.85, 2.4) } },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 local = vec4(position, 1.0);
        vec3 objectNormal = normal;
        #ifdef USE_INSTANCING
          local = instanceMatrix * local;
          objectNormal = mat3(instanceMatrix) * objectNormal;
        #endif
        vec4 mvPosition = modelViewMatrix * local;
        vNormal = normalize(normalMatrix * objectNormal);
        vView = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.2);
        gl_FragColor = vec4(uColor * (0.12 + rim * 1.6), (0.06 + rim) * uOpacity);
      }`,
  })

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
