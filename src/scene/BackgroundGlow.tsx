import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Color, Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import type { Theme } from '../features/theme'
import type { Mood } from './Stage'

// The canvas is opaque (so bloom works), so it paints the page background itself: the
// theme colour with the same soft glow at the top that the page body has.
const COLORS: Record<Theme, { bg: string; glow: string }> = {
  dark: { bg: '#04060B', glow: '#0E1A3A' },
  light: { bg: '#F3F1EC', glow: '#DCE3F0' },
}

const RED_GLOW = new Color('#4a0d18')

export function BackgroundGlow({ theme, mood }: { theme: Theme; mood: RefObject<Mood> }) {
  const aspect = useThree((state) => state.size.width / state.size.height)
  const mesh = useMemo(() => {
    const material = new ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uBg: { value: new Color() },
        uGlow: { value: new Color() },
        uRed: { value: RED_GLOW },
        uRedAmount: { value: 0 },
        uAspect: { value: 1 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.9999, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uBg;
        uniform vec3 uGlow;
        uniform vec3 uRed;
        uniform float uRedAmount;
        uniform float uAspect;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv - vec2(0.5, 1.0);
          p.x *= uAspect * 0.55;
          float glow = smoothstep(1.0, 0.0, length(p) * 1.15);
          vec3 glowColor = mix(uGlow, uRed, uRedAmount);
          gl_FragColor = vec4(mix(uBg, glowColor, min(1.0, glow * (1.0 + uRedAmount * 0.6))), 1.0);
          #include <colorspace_fragment>
        }`,
    })
    const quad = new Mesh(new PlaneGeometry(2, 2), material)
    quad.frustumCulled = false
    quad.renderOrder = -1
    return quad
  }, [])

  useEffect(() => {
    const material = mesh.material as ShaderMaterial
    material.uniforms.uBg!.value.set(COLORS[theme].bg)
    material.uniforms.uGlow!.value.set(COLORS[theme].glow)
  }, [mesh, theme])

  useEffect(() => {
    ;(mesh.material as ShaderMaterial).uniforms.uAspect!.value = aspect
  }, [mesh, aspect])

  useFrame(() => {
    ;(mesh.material as ShaderMaterial).uniforms.uRedAmount!.value = mood.current.red
  })

  useEffect(
    () => () => {
      mesh.geometry.dispose()
      ;(mesh.material as ShaderMaterial).dispose()
    },
    [mesh],
  )

  return <primitive object={mesh} />
}
