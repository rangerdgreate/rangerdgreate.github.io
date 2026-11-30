import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  MathUtils,
  NormalBlending,
  Plane,
  Points,
  Raycaster,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three'
import type { PerspectiveCamera } from 'three'
import type { Theme } from '../features/theme'
import type { SceneBus } from './bus'
import { GLOBE_RADIUS, LOCK_POS, PORTRAIT_HEIGHT, PORTRAIT_POS } from './layout'
import { particleFragment, particleVertex } from './particleShader'
import type { PortraitPoints } from './points'

const ASSEMBLE_SECONDS = 1.2

// Deterministic generator so the portrait looks the same on every visit.
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const buildGeometry = ({ cols, rows, count, data }: PortraitPoints) => {
  const rand = random(7)
  const order = Array.from({ length: count }, (_, index) => index)
  // Shuffle so that drawing only the first half (low quality) still covers the whole face.
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[order[i], order[j]] = [order[j]!, order[i]!]
  }
  const width = PORTRAIT_HEIGHT * (cols / rows)
  const target = new Float32Array(count * 3)
  const start = new Float32Array(count * 3)
  const stream = new Float32Array(count * 3)
  const extra = new Float32Array(count * 3)
  const toLock = new Vector3().subVectors(LOCK_POS, PORTRAIT_POS)
  const direction = new Vector3()
  order.forEach((source, i) => {
    const column = data[source * 4]!
    const row = data[source * 4 + 1]!
    const lum = data[source * 4 + 2]! / 255
    const edge = data[source * 4 + 3]! / 255
    target[i * 3] = ((column + 0.5 + (rand() - 0.5) * 0.7) / cols - 0.5) * width
    target[i * 3 + 1] = (0.5 - (row + 0.5 + (rand() - 0.5) * 0.7) / rows) * PORTRAIT_HEIGHT
    target[i * 3 + 2] = (lum - 0.5) * 0.35 + edge * 0.1
    direction.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize()
    const radius = 7 + rand() * 6
    start[i * 3] = direction.x * radius
    start[i * 3 + 1] = direction.y * radius
    start[i * 3 + 2] = direction.z * radius - 4
    direction.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize()
    const shell = GLOBE_RADIUS * (1 + rand() * 0.08)
    stream[i * 3] = toLock.x + direction.x * shell
    stream[i * 3 + 1] = toLock.y + direction.y * shell
    stream[i * 3 + 2] = toLock.z + direction.z * shell
    extra[i * 3] = lum
    extra[i * 3 + 1] = edge
    extra[i * 3 + 2] = rand()
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(target, 3))
  geometry.setAttribute('aStart', new BufferAttribute(start, 3))
  geometry.setAttribute('aStream', new BufferAttribute(stream, 3))
  geometry.setAttribute('aData', new BufferAttribute(extra, 3))
  return geometry
}

const THEMES: Record<Theme, { color: Color; hot: Color; intensity: number; additive: boolean }> = {
  dark: { color: new Color(0.2, 0.34, 0.95), hot: new Color(0.62, 0.74, 1), intensity: 1.05, additive: true },
  light: { color: new Color(0.03, 0.07, 0.42), hot: new Color(0.09, 0.2, 0.66), intensity: 1, additive: false },
}

export function ParticlePortrait({ points, bus, theme }: { points: PortraitPoints; bus: SceneBus; theme: Theme }) {
  const { size, viewport } = useThree()
  const geometry = useMemo(() => buildGeometry(points), [points])
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uAssemble: { value: 0 },
          uScatter: { value: 0 },
          uRepel: { value: 0 },
          uMouse: { value: new Vector2(99, 99) },
          uSize: { value: 0.05 },
          uScale: { value: 1 },
          uHalfHeight: { value: PORTRAIT_HEIGHT / 2 },
          uInvert: { value: 0 },
          uColor: { value: new Color() },
          uHot: { value: new Color() },
          uIntensity: { value: 1 },
          uAdditive: { value: 1 },
        },
      }),
    [],
  )
  const object = useMemo(() => {
    const cloud = new Points(geometry, material)
    cloud.position.copy(PORTRAIT_POS)
    cloud.frustumCulled = false
    return cloud
  }, [geometry, material])
  const assembleStart = useRef<number | null>(null)
  const assembled = useRef(false)
  const helpers = useMemo(() => ({ ray: new Raycaster(), plane: new Plane(new Vector3(0, 0, 1), 0), hit: new Vector3() }), [])

  useEffect(() => {
    const look = THEMES[theme]
    material.uniforms.uColor!.value.copy(look.color)
    material.uniforms.uHot!.value.copy(look.hot)
    material.uniforms.uIntensity!.value = look.intensity
    material.uniforms.uAdditive!.value = look.additive ? 1 : 0
    material.uniforms.uInvert!.value = look.additive ? 0 : 1
    material.blending = look.additive ? AdditiveBlending : NormalBlending
    material.needsUpdate = true
  }, [material, theme])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((state, delta) => {
    const uniforms = material.uniforms
    const time = state.clock.elapsedTime
    uniforms.uTime!.value = time
    const camera = state.camera as PerspectiveCamera
    uniforms.uScale!.value = (size.height * viewport.dpr) / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)))

    if (bus.assemble && assembleStart.current === null) {
      assembleStart.current = time
      bus.emit('portrait-assembling')
    }
    const progress = assembleStart.current === null ? 0 : Math.min(1, (time - assembleStart.current) / ASSEMBLE_SECONDS)
    uniforms.uAssemble!.value = progress
    if (progress >= 1 && !assembled.current) {
      assembled.current = true
      bus.emit('portrait-assembled')
    }

    uniforms.uScatter!.value = bus.scatter
    const fraction = bus.quality?.particles ?? (size.width < 700 ? 0.6 : 1)
    geometry.setDrawRange(0, Math.floor(points.count * fraction))

    // Mouse → point on the portrait plane, in the portrait's own coordinates.
    helpers.ray.setFromCamera(new Vector2(bus.pointer.x, bus.pointer.y), camera)
    helpers.plane.constant = -PORTRAIT_POS.z
    const repel = bus.pointer.active && progress >= 1 && helpers.ray.ray.intersectPlane(helpers.plane, helpers.hit)
    if (repel) uniforms.uMouse!.value.set(helpers.hit.x - PORTRAIT_POS.x, helpers.hit.y - PORTRAIT_POS.y)
    uniforms.uRepel!.value = MathUtils.damp(uniforms.uRepel!.value, repel ? 1 : 0, 6, delta)
  })

  return <primitive object={object} />
}
