import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { ComponentType } from 'react'
import { BOOT_DONE_EVENT } from '../boot/bootState'
import { readTheme } from '../features/theme'
import type { Theme } from '../features/theme'
import { createSceneBus } from './bus'
import type { SceneBus } from './bus'
import { loadSceneModule, sceneSupported } from './loader'
import type { StageProps } from './Stage'
import './stage.css'

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const pageTop = (element: HTMLElement) => element.getBoundingClientRect().top + window.scrollY

/** After first paint, when the browser is idle: the 3D chunk must never compete with content. */
const whenIdle = (task: () => void) => {
  const schedule = () => {
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(task, { timeout: 1500 })
    else setTimeout(task, 200)
  }
  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true })
}

/** Connects page input (scroll, pointer, drag, theme, boot) to the scene and scene events back to the page. */
const connect = (bus: SceneBus) => {
  const html = document.documentElement
  const intro = document.getElementById('intro')
  const lock = document.getElementById('lock')
  const counter = document.querySelector('.lock__count')
  const cleanups: (() => void)[] = []
  const listen = <K extends keyof WindowEventMap>(
    target: Window | HTMLElement,
    type: K,
    handler: (event: WindowEventMap[K]) => void,
    options?: AddEventListenerOptions,
  ) => {
    target.addEventListener(type, handler as EventListener, options)
    cleanups.push(() => target.removeEventListener(type, handler as EventListener, options))
  }

  const onScroll = () => {
    if (!intro || !lock) return
    const lockCentre = pageTop(lock) + lock.offsetHeight / 2 - window.innerHeight / 2
    const y = window.scrollY
    bus.camera.t = lockCentre > 0 ? clamp01(y / lockCentre) : 1
    bus.camera.pastLockPx = Math.max(0, y - lockCentre)
    bus.scatter = clamp01(y / (intro.offsetHeight * 0.9))
  }
  onScroll()
  listen(window, 'scroll', onScroll, { passive: true })
  listen(window, 'resize', onScroll)

  listen(window, 'pointermove', (event) => {
    if (event.pointerType !== 'mouse') return
    bus.pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    bus.pointer.y = -(event.clientY / window.innerHeight) * 2 + 1
    bus.pointer.active = true
  })
  const onLeave = () => {
    bus.pointer.active = false
  }
  document.documentElement.addEventListener('pointerleave', onLeave)
  cleanups.push(() => document.documentElement.removeEventListener('pointerleave', onLeave))

  // Drag anywhere on the lock section (except controls) to orbit. Touch drags only turn
  // horizontally, so vertical swipes still scroll the page (touch-action: pan-y).
  if (lock) {
    let dragging: { x: number; y: number; id: number; touch: boolean } | null = null
    listen(lock, 'pointerdown', (event) => {
      if (event.button !== 0 || (event.target instanceof Element && event.target.closest('a, button, input'))) return
      dragging = { x: event.clientX, y: event.clientY, id: event.pointerId, touch: event.pointerType !== 'mouse' }
      lock.dataset.dragging = 'true'
    })
    listen(window, 'pointermove', (event) => {
      if (!dragging || event.pointerId !== dragging.id) return
      bus.orbit.yaw += (event.clientX - dragging.x) * 0.006
      if (!dragging.touch) bus.orbit.pitch = Math.max(-0.5, Math.min(0.5, bus.orbit.pitch + (event.clientY - dragging.y) * 0.004))
      dragging.x = event.clientX
      dragging.y = event.clientY
    })
    const endDrag = () => {
      dragging = null
      delete lock.dataset.dragging
    }
    listen(window, 'pointerup', endDrag)
    listen(window, 'pointercancel', endDrag)
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === intro) bus.visible.intro = entry.isIntersecting
      if (entry.target === lock) bus.visible.lock = entry.isIntersecting
    }
    html.dataset.sceneVisible = String(bus.visible.intro || bus.visible.lock)
    bus.emit('visibility')
  })
  if (intro) observer.observe(intro)
  if (lock) observer.observe(lock)
  cleanups.push(() => observer.disconnect())

  listen(window, 'rw:theme' as keyof WindowEventMap, (event) => {
    bus.theme = (event as CustomEvent<Theme>).detail
    bus.emit('theme')
  })
  listen(window, BOOT_DONE_EVENT as keyof WindowEventMap, () => {
    bus.assemble = true
  })

  let blocked = 0
  cleanups.push(
    bus.on('ready', () => {
      html.dataset.scene = 'on'
    }),
    bus.on('attack-blocked', () => {
      blocked += 1
      if (counter) counter.textContent = String(blocked)
    }),
    bus.on('portrait-assembling', () => {
      html.dataset.portrait = 'assembling'
    }),
    bus.on('portrait-assembled', () => {
      html.dataset.portrait = 'assembled'
    }),
  )
  return () => cleanups.forEach((cleanup) => cleanup())
}

/**
 * Loads and mounts the WebGL scene when motion is allowed and WebGL works. Otherwise it marks
 * the page `data-scene="off"` and the static posters stay. Renders nothing on the server.
 */
export function SceneHost() {
  const [Stage, setStage] = useState<ComponentType<StageProps> | null>(null)
  const bus = useRef<SceneBus | null>(null)

  useEffect(() => {
    const html = document.documentElement
    if (!sceneSupported()) {
      html.dataset.scene = 'off'
      return
    }
    const booting = Boolean(html.dataset.boot)
    bus.current = createSceneBus(readTheme(), !booting)
    const disconnect = connect(bus.current)
    let cancelled = false
    const start = () =>
      loadSceneModule()
        .then((module) => !cancelled && setStage(() => module.Stage))
        .catch(() => {
          html.dataset.scene = 'off'
        })
    // During the boot the chunk downloads and parses (the progress bar waits for it), but
    // mounting it (WebGL context, shaders) waits until the doors have opened, so its long
    // tasks never stall the boot animation or a key press that skips it.
    if (booting) window.addEventListener(BOOT_DONE_EVENT, start, { once: true })
    else whenIdle(start)
    return () => {
      cancelled = true
      window.removeEventListener(BOOT_DONE_EVENT, start)
      disconnect()
    }
  }, [])

  if (!Stage || !bus.current) return null
  const sceneBus = bus.current
  // Portalled to <body> so the canvas sits behind <main> instead of inside its stacking context.
  return createPortal(
    <Stage
      bus={sceneBus}
      onContextLost={() => {
        sceneBus.lost = true
        sceneBus.emit('visibility')
        document.documentElement.dataset.scene = 'lost'
      }}
    />,
    document.body,
  )
}
