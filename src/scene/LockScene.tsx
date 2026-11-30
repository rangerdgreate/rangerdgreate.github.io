import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, InstancedMesh, MathUtils, Matrix4, Mesh, QuadraticBezierCurve3, SphereGeometry, TorusGeometry, Vector3 } from 'three'
import { AdditiveBlending, NormalBlending } from 'three'
import type { Color, MeshBasicMaterial, MeshPhysicalMaterial, Material } from 'three'
import type { RefObject } from 'react'
import type { Theme } from '../features/theme'
import type { SceneBus } from './bus'
import { Chains } from './Chains'
import { LOCK_POS, SHIELD_RADIUS } from './layout'
import { createGlow, createXrayShell, PALETTE, setGlowColor } from './materials'
import { NetworkGlobe } from './NetworkGlobe'
import { Padlock } from './padlock/Padlock'
import type { Mood } from './Stage'

const FIRST_ATTACK_S = 2.5
const ATTACK_EVERY_S = 4
const ATTACK_JITTER_S = 1
const FLIGHT_S = 1.05
const TRAIL = 8
const AUTO_ROTATE = 0.06

type LockSceneProps = {
  bus: SceneBus
  theme: Theme
  chrome: MeshPhysicalMaterial
  keyhole: Material
  labels: RefObject<HTMLDivElement | null>
  mood: RefObject<Mood>
}

type Attack = { curve: QuadraticBezierCurve3; start: number; hit: boolean }

const newAttack = (now: number): Attack => {
  // Attacks come from the camera-facing side so they are always visible.
  const direction = new Vector3(MathUtils.randFloatSpread(2), MathUtils.randFloatSpread(1.4), 0.6 + Math.random() * 0.6).normalize()
  const from = direction.clone().multiplyScalar(11)
  const to = direction.clone().multiplyScalar(SHIELD_RADIUS)
  const bend = new Vector3(-direction.y, direction.x, 0).multiplyScalar(MathUtils.randFloatSpread(5))
  const control = from.clone().add(to).multiplyScalar(0.5).add(bend)
  return { curve: new QuadraticBezierCurve3(from, control, to), start: now, hit: false }
}

export function LockScene({ bus, theme, chrome, keyhole, labels, mood }: LockSceneProps) {
  const orbit = useRef<Group>(null)
  const tension = useRef(0)
  const clock = useRef({ time: 0, nextAttack: FIRST_ATTACK_S, spin: 0, pulse: 1 })
  const attack = useRef<Attack | null>(null)
  const shell = useMemo(createXrayShell, [])
  useEffect(() => () => shell.dispose(), [shell])

  const effects = useMemo(() => {
    const shield = new Mesh(new TorusGeometry(SHIELD_RADIUS, 0.018, 8, 128), createGlow(...PALETTE.blue, 0.25))
    const shockwave = new Mesh(new TorusGeometry(SHIELD_RADIUS, 0.04, 8, 128), createGlow(...PALETTE.blue, 0))
    const trail = new InstancedMesh(new SphereGeometry(0.09, 12, 8), createGlow(...PALETTE.red), TRAIL)
    trail.frustumCulled = false
    trail.visible = false
    const spark = new Mesh(new SphereGeometry(0.5, 20, 14), createGlow(...PALETTE.red, 0))
    spark.visible = false
    return { shield, shockwave, trail, spark }
  }, [])

  useEffect(
    () => () => {
      for (const mesh of [effects.shield, effects.shockwave, effects.trail, effects.spark]) {
        mesh.geometry.dispose()
        ;(mesh.material as Material).dispose()
      }
    },
    [effects],
  )

  useEffect(() => {
    // Additive glow vanishes on cream, so by day the x-ray shell is drawn as blue ink.
    const color = shell.uniforms.uColor!.value as Color
    if (theme === 'dark') color.setRGB(0.45, 0.85, 2.4)
    else color.set('#2A52C9')
    shell.blending = theme === 'dark' ? AdditiveBlending : NormalBlending
    shell.needsUpdate = true
  }, [shell, theme])

  useEffect(() => {
    setGlowColor(effects.shield.material as MeshBasicMaterial, 'blue', theme)
    setGlowColor(effects.shockwave.material as MeshBasicMaterial, 'blue', theme)
    setGlowColor(effects.trail.material as MeshBasicMaterial, 'red', theme)
    setGlowColor(effects.spark.material as MeshBasicMaterial, 'red', theme)
  }, [effects, theme])

  const scratch = useMemo(() => ({ point: new Vector3(), matrix: new Matrix4() }), [])

  useFrame((_, delta) => {
    const state = clock.current
    const group = orbit.current
    if (!group) return

    // Drag to orbit (with damping) plus a slow idle spin.
    state.spin += AUTO_ROTATE * delta
    group.rotation.y = MathUtils.damp(group.rotation.y, bus.orbit.yaw + state.spin, 4, delta)
    group.rotation.x = MathUtils.damp(group.rotation.x, MathUtils.clamp(bus.orbit.pitch, -0.5, 0.5), 4, delta)

    // X-ray: the chrome steps aside and the see-through shells glow in its place.
    const xray = mood.current.xray
    shell.uniforms.uOpacity!.value = xray
    chrome.visible = xray < 0.5
    keyhole.visible = xray < 0.5

    tension.current = MathUtils.damp(tension.current, 0, 3, delta)
    state.pulse = Math.min(1, state.pulse + delta / 0.8)
    // Shield ring brightens on a hit while a shockwave ring expands and fades.
    ;(effects.shield.material as MeshBasicMaterial).opacity = 0.22 + 0.6 * (1 - state.pulse)
    effects.shockwave.scale.setScalar(1 + 0.5 * (1 - (1 - state.pulse) ** 3))
    ;(effects.shockwave.material as MeshBasicMaterial).opacity = 1 - state.pulse

    const spark = effects.spark
    const sparkMaterial = spark.material as MeshBasicMaterial
    if (spark.visible) {
      sparkMaterial.opacity = Math.max(0, sparkMaterial.opacity - delta * 2.4)
      spark.scale.multiplyScalar(1 + delta * 2)
      if (sparkMaterial.opacity <= 0) spark.visible = false
    }

    if (!bus.visible.lock) return
    state.time += delta
    const faster = 1 + bus.redTeam * 4
    if (!attack.current && state.time >= state.nextAttack) attack.current = newAttack(state.time)

    const current = attack.current
    if (!current) return
    const progress = Math.min(1, ((state.time - current.start) / FLIGHT_S) * faster)
    effects.trail.visible = true
    for (let i = 0; i < TRAIL; i++) {
      const t = Math.max(0, progress ** 2 - i * 0.025)
      current.curve.getPoint(t, scratch.point)
      const scale = 1 - i / TRAIL
      scratch.matrix.makeScale(scale, scale, scale).setPosition(scratch.point)
      effects.trail.setMatrixAt(i, scratch.matrix)
    }
    effects.trail.instanceMatrix.needsUpdate = true

    if (progress >= 1 && !current.hit) {
      current.hit = true
      tension.current = 1
      state.pulse = 0
      spark.position.copy(current.curve.v2)
      spark.scale.setScalar(0.2)
      sparkMaterial.opacity = 1
      spark.visible = true
      effects.trail.visible = false
      attack.current = null
      state.nextAttack = state.time + (ATTACK_EVERY_S + MathUtils.randFloatSpread(ATTACK_JITTER_S * 2)) / faster
      bus.emit('attack-blocked')
    }
  })

  return (
    <group position={LOCK_POS}>
      <group ref={orbit}>
        <Padlock chrome={chrome} keyhole={keyhole} shell={shell} />
        <Chains material={chrome} shell={shell} tension={tension} />
        <NetworkGlobe theme={theme} labels={labels} active={() => bus.visible.lock} mood={mood} />
      </group>
      <primitive object={effects.shield} />
      <primitive object={effects.shockwave} />
      <primitive object={effects.trail} />
      <primitive object={effects.spark} />
    </group>
  )
}
