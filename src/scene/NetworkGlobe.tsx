import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  Points,
  PointsMaterial,
  QuadraticBezierCurve3,
  SphereGeometry,
  Vector3,
} from 'three'
import type { RefObject } from 'react'
import type { Theme } from '../features/theme'
import type { Mood } from './Stage'
import { GLOBE_RADIUS } from './layout'
import { createGlow, PALETTE, setGlowColor } from './materials'

type ProjectNode = { name: string; lat: number; lon: number; attack?: boolean }

// Project nodes are placed on the camera-facing hemisphere so their labels stay readable.
const PROJECT_NODES: ProjectNode[] = [
  { name: 'CyberScan', lat: 30, lon: -42 },
  { name: 'WebSentry', lat: 36, lon: 40 },
  { name: 'Shopora', lat: -28, lon: -50 },
  { name: 'WebGuard', lat: -32, lon: 46, attack: true },
]
const FILLER_NODES = 46
const SAMPLES_PER_LINK = 18
const PACKETS = 26

const onSphere = (lat: number, lon: number, radius = GLOBE_RADIUS) => {
  const phi = (lat * Math.PI) / 180
  const theta = (lon * Math.PI) / 180
  return new Vector3(Math.cos(phi) * Math.sin(theta), Math.sin(phi), Math.cos(phi) * Math.cos(theta)).multiplyScalar(radius)
}

const fibonacciSphere = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const theta = Math.PI * (3 - Math.sqrt(5)) * i
    return new Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(GLOBE_RADIUS)
  })

/** An arc between two points that bows outward, or into the lock when `end` is the centre. */
const arc = (start: Vector3, end: Vector3) => {
  const mid = new Vector3().addVectors(start, end).multiplyScalar(0.5)
  const lift = end.lengthSq() < 0.01 ? 0.35 : 1.28
  const control = mid.lengthSq() < 0.01 ? start.clone().multiplyScalar(0.5) : mid.normalize().multiplyScalar(GLOBE_RADIUS * lift)
  return new QuadraticBezierCurve3(start, control, end).getPoints(SAMPLES_PER_LINK)
}

const buildNetwork = () => {
  const projects = PROJECT_NODES.map((node) => onSphere(node.lat, node.lon))
  const fillers = fibonacciSphere(FILLER_NODES)
  const nearest = (from: Vector3, pool: Vector3[], k: number) =>
    [...pool].sort((p, q) => p.distanceToSquared(from) - q.distanceToSquared(from)).slice(1, k + 1)
  const links: Vector3[][] = []
  for (const project of projects) {
    links.push(arc(project, new Vector3()))
    for (const near of nearest(project, fillers, 2)) links.push(arc(project, near))
  }
  fillers.forEach((filler, index) => {
    if (index % 3 === 0) for (const near of nearest(filler, fillers, 1)) links.push(arc(filler, near))
  })
  return { projects, fillers, links }
}

const latLongLines = () => {
  const positions: number[] = []
  const push = (a: Vector3, b: Vector3) => positions.push(a.x, a.y, a.z, b.x, b.y, b.z)
  for (let lat = -60; lat <= 60; lat += 30)
    for (let lon = 0; lon < 360; lon += 6) push(onSphere(lat, lon), onSphere(lat, lon + 6))
  for (let lon = 0; lon < 180; lon += 30)
    for (let lat = -90; lat < 270; lat += 6) push(onSphere(lat, lon), onSphere(lat + 6, lon))
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  return geometry
}

const linksGeometry = (links: Vector3[][]) => {
  const positions: number[] = []
  for (const samples of links)
    for (let i = 0; i < samples.length - 1; i++) {
      const a = samples[i]!
      const b = samples[i + 1]!
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z)
    }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  return geometry
}

const LINE_COLORS: Record<Theme, { wire: Color; link: Color }> = {
  dark: { wire: new Color('#5B8CFF'), link: new Color('#3FE0D0') },
  light: { wire: new Color('#2A52C9'), link: new Color('#086A63') },
}

type GlobeProps = { theme: Theme; labels: RefObject<HTMLDivElement | null>; active: () => boolean; mood: RefObject<Mood> }

const RED = new Color(3.2, 0.35, 0.45)

export function NetworkGlobe({ theme, labels, active, mood }: GlobeProps) {
  const { camera, size } = useThree()
  const network = useMemo(buildNetwork, [])
  const parts = useMemo(() => {
    const group = new Group()
    const wireMaterial = new LineBasicMaterial({ transparent: true, opacity: 0.16, depthWrite: false })
    const linkMaterial = new LineBasicMaterial({ transparent: true, opacity: 0.32, depthWrite: false })
    group.add(new LineSegments(latLongLines(), wireMaterial), new LineSegments(linksGeometry(network.links), linkMaterial))

    const fillerGeometry = new BufferGeometry().setFromPoints(network.fillers)
    const fillerMaterial = new PointsMaterial({ size: 0.07, transparent: true, opacity: 0.8, depthWrite: false })
    group.add(new Points(fillerGeometry, fillerMaterial))

    const nodeGeometry = new SphereGeometry(0.11, 16, 12)
    const nodeMaterials = network.projects.map((position, index) => {
      const [r, g, b] = PROJECT_NODES[index]!.attack ? PALETTE.red : PALETTE.cyan
      const material = createGlow(r, g, b)
      const node = new Mesh(nodeGeometry, material)
      node.position.copy(position)
      group.add(node)
      return material
    })

    const packetMaterial = createGlow(...PALETTE.cyan)
    const packets = new InstancedMesh(new SphereGeometry(0.05, 8, 6), packetMaterial, PACKETS)
    packets.frustumCulled = false
    group.add(packets)
    const routes = Array.from({ length: PACKETS }, (_, i) => ({
      link: network.links[(i * 7) % network.links.length]!,
      speed: 0.18 + ((i * 37) % 10) / 40,
      offset: (i * 0.61) % 1,
      reverse: i % 2 === 1,
    }))
    return { group, wireMaterial, linkMaterial, fillerMaterial, nodeMaterials, packetMaterial, packets, routes }
  }, [network])

  useEffect(() => {
    const colors = LINE_COLORS[theme]
    parts.wireMaterial.color.copy(colors.wire)
    parts.linkMaterial.color.copy(colors.link)
    parts.fillerMaterial.color.copy(colors.wire)
    parts.wireMaterial.opacity = theme === 'dark' ? 0.16 : 0.22
    parts.nodeMaterials.forEach((material, index) =>
      setGlowColor(material, PROJECT_NODES[index]!.attack ? 'red' : 'cyan', theme),
    )
    setGlowColor(parts.packetMaterial, 'cyan', theme)
  }, [parts, theme])

  // One DOM label per project node (aria-hidden: the section lists the projects as text).
  useEffect(() => {
    const container = labels.current
    if (!container) return
    const elements = PROJECT_NODES.map((node) => {
      const element = document.createElement('span')
      element.className = node.attack ? 'scene-label scene-label--attack' : 'scene-label'
      element.textContent = node.name
      container.append(element)
      return element
    })
    parts.group.userData.labels = elements
    return () => elements.forEach((element) => element.remove())
  }, [labels, parts])

  useEffect(
    () => () =>
      parts.group.traverse((child) => {
        if ('geometry' in child && child.geometry instanceof BufferGeometry) child.geometry.dispose()
      }),
    [parts],
  )

  const scratch = useMemo(
    () => ({ matrix: new Matrix4(), point: new Vector3(), world: new Vector3(), toCamera: new Vector3(), center: new Vector3() }),
    [],
  )

  const clock = useMemo(() => ({ time: 0, base: new Color(), red: false }), [])

  useFrame((_, delta) => {
    const { xray, red } = mood.current
    // Red team: packets race (a packet storm) and glow red. X-ray: the network's wiring shows.
    clock.time += delta * (1 + red * 5)
    const time = clock.time
    parts.wireMaterial.opacity = (theme === 'dark' ? 0.16 : 0.22) + xray * 0.45
    parts.linkMaterial.opacity = 0.32 + xray * 0.4
    if (red > 0.01 && !clock.red) {
      clock.red = true
      clock.base.copy(parts.packetMaterial.color)
    }
    if (clock.red) {
      parts.packetMaterial.color.copy(clock.base).lerp(RED, red)
      if (red <= 0.01) {
        parts.packetMaterial.color.copy(clock.base)
        clock.red = false
      }
    }
    parts.routes.forEach((route, index) => {
      const progress = (time * route.speed + route.offset) % 1
      const along = route.reverse ? 1 - progress : progress
      const scaled = along * (route.link.length - 1)
      const i = Math.floor(scaled)
      scratch.point.lerpVectors(route.link[i]!, route.link[Math.min(i + 1, route.link.length - 1)]!, scaled - i)
      scratch.matrix.makeTranslation(scratch.point.x, scratch.point.y, scratch.point.z)
      parts.packets.setMatrixAt(index, scratch.matrix)
    })
    parts.packets.instanceMatrix.needsUpdate = true

    const elements = parts.group.userData.labels as HTMLElement[] | undefined
    if (!elements) return
    const show = active()
    scratch.center.setFromMatrixPosition(parts.group.matrixWorld)
    network.projects.forEach((position, index) => {
      const element = elements[index]!
      scratch.world.copy(position).applyMatrix4(parts.group.matrixWorld)
      scratch.toCamera.subVectors(camera.position, scratch.world).normalize()
      // Nodes on the far side of the globe dim their labels.
      const facing = scratch.point.subVectors(scratch.world, scratch.center).normalize().dot(scratch.toCamera)
      scratch.world.project(camera)
      const x = (scratch.world.x * 0.5 + 0.5) * size.width
      const y = (-scratch.world.y * 0.5 + 0.5) * size.height
      element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      // Labels on the right half sit left of their node so they never run off screen.
      const side = x > size.width * 0.6 ? 'left' : 'right'
      if (element.dataset.side !== side) element.dataset.side = side
      element.style.opacity = show ? (facing > -0.1 ? '1' : '0.25') : '0'
    })
  })

  return <primitive object={parts.group} />
}
