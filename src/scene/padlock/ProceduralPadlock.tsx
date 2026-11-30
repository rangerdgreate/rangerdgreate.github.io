import { useEffect, useMemo } from 'react'
import { CurvePath, CylinderGeometry, Group, LineCurve3, Mesh, QuadraticBezierCurve3, TorusGeometry, TubeGeometry, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { PadlockModelProps } from './types'

export const BODY_CENTER = new Vector3(0, -0.45, 0)
export const BODY_SIZE = { width: 2.4, height: 2, depth: 0.95 }

/** A U-shaped shackle path: two legs joined by a rounded top. */
const shacklePath = () => {
  const path = new CurvePath<Vector3>()
  const half = 0.74
  const legTop = 1.15
  path.add(new LineCurve3(new Vector3(-half, 0.45, 0), new Vector3(-half, legTop, 0)))
  // Two quadratic quarter arcs approximate the semicircle well enough at this tube radius.
  path.add(new QuadraticBezierCurve3(new Vector3(-half, legTop, 0), new Vector3(-half, legTop + half * 1.05, 0), new Vector3(0, legTop + half * 1.05, 0)))
  path.add(new QuadraticBezierCurve3(new Vector3(0, legTop + half * 1.05, 0), new Vector3(half, legTop + half * 1.05, 0), new Vector3(half, legTop, 0)))
  path.add(new LineCurve3(new Vector3(half, legTop, 0), new Vector3(half, 0.45, 0)))
  return path
}

export function ProceduralPadlock({ chrome, keyhole, shell }: PadlockModelProps) {
  const model = useMemo(() => {
    const group = new Group()
    const body = new Mesh(new RoundedBoxGeometry(BODY_SIZE.width, BODY_SIZE.height, BODY_SIZE.depth, 6, 0.2), chrome)
    body.position.copy(BODY_CENTER)
    const shackle = new Mesh(new TubeGeometry(shacklePath(), 96, 0.15, 20, false), chrome)
    const bezel = new Mesh(new TorusGeometry(0.27, 0.045, 12, 40), chrome)
    bezel.position.set(0, -0.3, BODY_SIZE.depth / 2 + 0.01)
    const hole = new Mesh(new CylinderGeometry(0.17, 0.17, 0.06, 32), keyhole)
    hole.rotation.x = Math.PI / 2
    hole.position.set(0, -0.3, BODY_SIZE.depth / 2 + 0.005)
    const slot = new Mesh(new CylinderGeometry(0.06, 0.1, 0.42, 16), keyhole)
    slot.position.set(0, -0.55, BODY_SIZE.depth / 2 + 0.005)
    slot.scale.z = 0.25
    group.add(body, shackle, bezel, hole, slot)
    // X-ray twins share each geometry and transform; the shell material decides when they show.
    for (const mesh of [body, shackle, bezel, hole, slot]) {
      const twin = new Mesh(mesh.geometry, shell)
      twin.position.copy(mesh.position)
      twin.rotation.copy(mesh.rotation)
      twin.scale.copy(mesh.scale)
      group.add(twin)
    }
    return group
  }, [chrome, keyhole, shell])

  useEffect(
    () => () =>
      model.traverse((child) => {
        if (child instanceof Mesh && child.material !== shell) child.geometry.dispose()
      }),
    [model, shell],
  )

  return <primitive object={model} />
}
