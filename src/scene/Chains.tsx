import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Curve, InstancedMesh, Matrix4, TorusGeometry, Vector3 } from 'three'
import type { Material, MeshPhysicalMaterial } from 'three'
import { BODY_CENTER } from './padlock/ProceduralPadlock'

const Z = new Vector3(0, 0, 1)
const LINK_PITCH = 0.27
const LINK_STRETCH = 1.45

/**
 * A rounded-rectangle loop (superellipse, n = 4) in the plane spanned by `axis` and Z, so a
 * chain can wrap diagonally around the lock body and hug its corners.
 */
class WrapLoop extends Curve<Vector3> {
  constructor(
    private readonly axis: Vector3,
    public a: number,
    public b: number,
  ) {
    super()
  }

  getPoint(t: number, target = new Vector3()) {
    const angle = t * Math.PI * 2
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    const x = this.a * Math.sign(c) * Math.abs(c) ** 0.5
    const z = this.b * Math.sign(s) * Math.abs(s) ** 0.5
    return target.copy(this.axis).multiplyScalar(x).addScaledVector(Z, z)
  }
}

type Loop = { axis: Vector3; normal: Vector3; a: number; b: number; links: number }

const LOOPS: Loop[] = [33, -33].map((degrees, index) => {
  const radians = (degrees * Math.PI) / 180
  const axis = new Vector3(Math.cos(radians), Math.sin(radians), 0)
  const loop = new WrapLoop(axis, 1.68, 0.62 + index * 0.09)
  return {
    axis,
    normal: new Vector3().crossVectors(axis, Z).normalize(),
    a: loop.a,
    b: loop.b,
    links: Math.floor(loop.getLength() / LINK_PITCH),
  }
})

const TOTAL_LINKS = LOOPS.reduce((sum, loop) => sum + loop.links, 0)

/** `tension` is read every frame (0 = slack, 1 = pulled tight after a blocked attack). */
type ChainsProps = { material: MeshPhysicalMaterial; shell: Material; tension: { current: number } }

export function Chains({ material, shell, tension }: ChainsProps) {
  const mesh = useMemo(() => {
    const geometry = new TorusGeometry(0.15, 0.045, 8, 20)
    geometry.scale(LINK_STRETCH, 1, 1)
    const instanced = new InstancedMesh(geometry, material, TOTAL_LINKS)
    instanced.position.copy(BODY_CENTER)
    // X-ray twin: same geometry and the same per-link matrices.
    const twin = new InstancedMesh(geometry, shell, TOTAL_LINKS)
    twin.instanceMatrix = instanced.instanceMatrix
    instanced.add(twin)
    return instanced
  }, [material, shell])
  const applied = useRef(-1)

  useEffect(() => () => mesh.geometry.dispose(), [mesh])

  useFrame(() => {
    const value = tension.current
    if (Math.abs(value - applied.current) < 0.002) return
    applied.current = value
    const matrix = new Matrix4()
    const tangent = new Vector3()
    const outward = new Vector3()
    const across = new Vector3()
    const point = new Vector3()
    let index = 0
    for (const loop of LOOPS) {
      const curve = new WrapLoop(loop.axis, loop.a * (1 - 0.04 * value), loop.b * (1 - 0.1 * value))
      for (let i = 0; i < loop.links; i++) {
        const u = i / loop.links
        curve.getPointAt(u, point)
        curve.getTangentAt(u, tangent)
        outward.crossVectors(tangent, loop.normal).normalize()
        // Alternate each link's plane by 90° like a real chain.
        const side = i % 2 === 0 ? outward : loop.normal
        across.crossVectors(tangent, side).normalize()
        matrix.makeBasis(tangent, side, across).setPosition(point)
        mesh.setMatrixAt(index++, matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return <primitive object={mesh} />
}
