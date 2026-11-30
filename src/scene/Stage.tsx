import { Component, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MathUtils } from 'three'
import type { RefObject } from 'react'
import { BackgroundGlow } from './BackgroundGlow'
import type { SceneBus } from './bus'
import { CameraRig } from './CameraRig'
import { Effects } from './Effects'
import { createEnvironment } from './environment'
import { FOV } from './layout'
import { loadPortraitPoints } from './loader'
import { LockScene } from './LockScene'
import { applyChromeTheme, createChrome, createKeyholeMaterial } from './materials'
import { ParticlePortrait } from './ParticlePortrait'
import type { PortraitPoints } from './points'

export type StageProps = { bus: SceneBus; onContextLost: () => void; onUnavailable: () => void }

/** Eased versions of the bus's x-ray and red-team switches, shared by every part of the scene. */
export type Mood = { xray: number; red: number }

/** Entry of the lazy 3D chunk: one fixed WebGL canvas behind the page, plus its HTML labels. */
export function Stage({ bus, onContextLost, onUnavailable }: StageProps) {
  const labels = useRef<HTMLDivElement>(null)
  const [points, setPoints] = useState<PortraitPoints | null>(null)

  useEffect(() => {
    let alive = true
    loadPortraitPoints()
      .then((loaded) => alive && setPoints(loaded))
      .catch(() => {
        // Without particle data the lock scene still runs; the duotone photo stays in the intro.
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <div className="stage" aria-hidden="true">
      <SceneBoundary onError={onUnavailable}>
        <Canvas
          flat
          dpr={[1, 2]}
          camera={{ fov: FOV, near: 0.1, far: 200, position: [0, 0, 12] }}
          gl={{ antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' }}
          onCreated={({ gl }) =>
            gl.domElement.addEventListener('webglcontextlost', (event) => {
              event.preventDefault()
              onContextLost()
            })
          }
        >
          <SceneContents bus={bus} points={points} labels={labels} />
        </Canvas>
      </SceneBoundary>
      <div className="scene-labels" ref={labels} />
    </div>
  )
}

/** If the renderer can't be created (or the scene throws), the poster takes over quietly. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** After this long with no scroll, build the rest of the scene anyway. */
const FULL_SCENE_FALLBACK_MS = 12_000

/**
 * The scene is built in two stages so the first one stays cheap: the particle portrait (what's
 * on screen after the boot) mounts at once; the lock scene, its environment lighting and the
 * bloom pipeline mount on the first scroll, when the lock section nears the viewport, or after
 * an idle fallback. Phones do the heavy work when it's needed, not while the page is loading.
 */
const useFullScene = (bus: SceneBus) => {
  const [full, setFull] = useState(false)
  useEffect(() => {
    if (full) return
    const go = () => setFull(true)
    if (bus.visible.lock || window.scrollY > 0) {
      go()
      return
    }
    const offScroll = bus.on('scroll', go)
    const offVisibility = bus.on('visibility', () => bus.visible.lock && go())
    const timer = window.setTimeout(go, FULL_SCENE_FALLBACK_MS)
    return () => {
      offScroll()
      offVisibility()
      window.clearTimeout(timer)
    }
  }, [bus, full])
  return full
}

type ContentsProps = { bus: SceneBus; points: PortraitPoints | null; labels: RefObject<HTMLDivElement | null> }

function SceneContents({ bus, points, labels }: ContentsProps) {
  const { gl, scene, setFrameloop, invalidate } = useThree()
  const [theme, setTheme] = useState(bus.theme)
  const chrome = useMemo(createChrome, [])
  const keyhole = useMemo(createKeyholeMaterial, [])
  const mood = useRef<Mood>({ xray: 0, red: 0 })
  const full = useFullScene(bus)

  useFrame((_, delta) => {
    mood.current.xray = MathUtils.damp(mood.current.xray, bus.xray, 6, delta)
    mood.current.red = MathUtils.damp(mood.current.red, bus.redTeam, 4, delta)
  }, -1)

  useEffect(() => bus.on('theme', () => setTheme(bus.theme)), [bus])

  useEffect(() => {
    applyChromeTheme(chrome, theme)
    if (!full) return
    const environment = createEnvironment(gl, theme)
    scene.environment = environment
    return () => environment.dispose()
  }, [chrome, full, gl, scene, theme])

  // Render only while a 3D section is on screen (and the context is alive). Paused, the scene
  // redraws only when the page scrolls, so nothing moves on its own.
  useEffect(() => {
    const update = () => {
      const showing = !bus.lost && (bus.visible.intro || bus.visible.lock)
      setFrameloop(!showing ? 'never' : bus.paused ? 'demand' : 'always')
      if (showing) invalidate()
    }
    update()
    const offVisibility = bus.on('visibility', update)
    const offScroll = bus.on('scroll', () => {
      if (bus.paused) invalidate()
    })
    return () => {
      offVisibility()
      offScroll()
    }
  }, [bus, setFrameloop, invalidate])

  useEffect(() => {
    bus.emit('ready')
    return () => {
      chrome.dispose()
      keyhole.dispose()
    }
  }, [bus, chrome, keyhole])

  return (
    <>
      <BackgroundGlow theme={theme} mood={mood} />
      <CameraRig bus={bus} />
      {points && <ParticlePortrait points={points} bus={bus} theme={theme} />}
      {full && (
        <>
          <LockScene bus={bus} theme={theme} chrome={chrome} keyhole={keyhole} labels={labels} mood={mood} />
          <Effects bus={bus} />
        </>
      )}
    </>
  )
}
