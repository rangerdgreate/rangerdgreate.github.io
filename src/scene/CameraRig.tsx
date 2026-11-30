import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import type { PerspectiveCamera } from 'three'
import type { SceneBus } from './bus'
import { LOCK_SHOT, PORTRAIT_SHOT } from './layout'

type Shot = typeof PORTRAIT_SHOT

/** power2.inOut, the brief's camera easing. */
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

/**
 * Moves the camera from the portrait to the lock as the page scrolls, keeps each shot framed
 * for the current aspect ratio, and adds a slight parallax from the cursor.
 */
export function CameraRig({ bus }: { bus: SceneBus }) {
  const { camera, size } = useThree()
  const target = useMemo(() => ({ position: new Vector3(), aim: new Vector3(), look: new Vector3() }), [])
  const settled = useRef(false)

  useFrame((_, delta) => {
    const perspective = camera as PerspectiveCamera
    const tanHalf = Math.tan(MathUtils.degToRad(perspective.fov / 2))
    const aspect = size.width / size.height
    const distance = (shot: Shot) => Math.max(shot.fitHeight / (2 * tanHalf), shot.fitWidth / (2 * tanHalf * aspect))

    const t = easeInOut(MathUtils.clamp(bus.camera.t, 0, 1))
    const dist = MathUtils.lerp(distance(PORTRAIT_SHOT), distance(LOCK_SHOT), t)
    target.aim.lerpVectors(PORTRAIT_SHOT.aim, LOCK_SHOT.aim, t)
    // Past the lock, the scene scrolls away at the same speed as the page.
    target.aim.y -= bus.camera.pastLockPx * ((2 * dist * tanHalf) / size.height)
    target.position.set(target.aim.x + bus.pointer.x * 0.3, target.aim.y + bus.pointer.y * 0.18, dist)

    if (!settled.current) {
      settled.current = true
      camera.position.copy(target.position)
      target.look.copy(target.aim)
    } else {
      camera.position.x = MathUtils.damp(camera.position.x, target.position.x, 5, delta)
      camera.position.y = MathUtils.damp(camera.position.y, target.position.y, 8, delta)
      camera.position.z = MathUtils.damp(camera.position.z, target.position.z, 5, delta)
      target.look.x = MathUtils.damp(target.look.x, target.aim.x, 5, delta)
      target.look.y = MathUtils.damp(target.look.y, target.aim.y, 8, delta)
    }
    camera.lookAt(target.look)
  })

  return null
}
