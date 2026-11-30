import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { PadlockGlyph } from '../components/PadlockGlyph'
import { bootSound } from './bootAudio'
import { BOOT, BOOT_LINES, BOOT_NAME } from './bootConfig'
import type { BootLine } from './bootConfig'
import { BOOT_DONE_EVENT, BOOT_EVENT, markBootSeen, prefersReducedMotion } from './bootState'
import { loadPortraitPoints, loadSceneModule, sceneSupported } from '../scene/loader'
import { createLoadTracker, imageReady } from './loadTracker'
import type { LoadTracker } from './loadTracker'
import { scrambleTo } from './scramble'
import './boot.css'

type Stage = 'crt' | 'terminal' | 'granted' | 'doors'

/** If the page took longer than this to become interactive, skip the boot instead of starting it late. */
const LATE_START_MS = 5000
const HEX_ROWS = 40

/** What the progress bar waits for: fonts, the intro photo, and (when it will run) the 3D chunk. */
const trackPageAssets = (tracker: LoadTracker) => {
  tracker.track('fonts', 1, document.fonts?.ready ?? Promise.resolve())
  tracker.track('portrait', 0.5, imageReady(document.querySelector<HTMLImageElement>('.intro__portrait img')))
  if (!sceneSupported()) return
  tracker.track('scene', 3, loadSceneModule())
  tracker.track('points', 1, loadPortraitPoints())
}

export function BootSequence() {
  const [run, setRun] = useState(0)
  const [status, setStatus] = useState('')

  useEffect(() => {
    const root = document.documentElement
    let frame = 0
    if (root.dataset.boot === 'pending') {
      if (performance.now() > LATE_START_MS || prefersReducedMotion()) delete root.dataset.boot
      // Mount the boot's layers two frames after the first paint (the CSS black layer covers that
      // moment): the page paints before any heavy animated full-screen layers exist.
      else frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => setRun(1))))
    }
    const replay = () => {
      if (!prefersReducedMotion()) setRun((current) => current + 1)
    }
    window.addEventListener(BOOT_EVENT, replay)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener(BOOT_EVENT, replay)
    }
  }, [])

  return (
    <>
      {run > 0 && <BootRun key={run} onStatus={setStatus} onDone={() => setRun(0)} />}
      <p className="sr-only" role="status">
        {status}
      </p>
    </>
  )
}

function BootRun({ onStatus, onDone }: { onStatus: (status: string) => void; onDone: () => void }) {
  const [stage, setStage] = useState<Stage>('crt')
  const [lines, setLines] = useState(0)
  const [soundOn, setSoundOn] = useState(bootSound.enabled)
  const rootRef = useRef<HTMLDivElement>(null)
  const skipRef = useRef<() => void>(() => {})
  // Parent callbacks change identity on every render; the timeline must not restart because of that.
  const callbacks = useRef({ onStatus, onDone })
  callbacks.current = { onStatus, onDone }

  // Layout effect: the skip listeners must exist before the overlay first paints, or a key
  // pressed in that first frame would be lost.
  useLayoutEffect(() => {
    const root = rootRef.current!
    const html = document.documentElement
    const name = root.querySelector<HTMLElement>('.boot__name')!
    const bar = root.querySelector<HTMLElement>('.boot__bar')!
    const timers: number[] = []
    const tracker = createLoadTracker()
    const seed = Math.floor(Math.random() * 1e6)
    const start = performance.now()
    let frame = 0
    let shownLines = 0
    let granted = false
    let doorsOpen = false
    let finished = false

    html.dataset.boot = 'running'
    markBootSeen()
    callbacks.current.onStatus('Loading portfolio')
    trackPageAssets(tracker)

    // Only touch the DOM when something visibly changed: rewriting identical text every frame
    // costs a text layout and paint per frame for nothing.
    const shown = { name: '', percent: '', bar: -1 }
    const draw = (progress: number, elapsed: number) => {
      const nextName = scrambleTo(BOOT_NAME, progress, seed + Math.floor(elapsed / 70))
      if (nextName !== shown.name) name.textContent = shown.name = nextName
      const barValue = Math.round(progress * 1000) / 1000
      if (barValue !== shown.bar) bar.style.transform = `scaleX(${(shown.bar = barValue)})`
      const percent = `${Math.round(progress * 100)}%`
      if (percent === shown.percent) return
      shown.percent = percent
      for (const element of root.querySelectorAll<HTMLElement>('[data-percent]')) element.textContent = percent
    }

    const finish = () => {
      if (finished) return
      finished = true
      delete html.dataset.boot
      callbacks.current.onStatus('Portfolio loaded')
      window.dispatchEvent(new Event(BOOT_DONE_EVENT))
      callbacks.current.onDone()
    }

    const openDoors = () => {
      if (doorsOpen) return
      doorsOpen = true
      window.cancelAnimationFrame(frame)
      draw(1, performance.now() - start)
      setLines(BOOT_LINES.length)
      setStage('doors')
      bootSound.play('whoosh')
      timers.push(window.setTimeout(finish, BOOT.doorsDelay + BOOT.doors + 40))
    }
    skipRef.current = openDoors

    const tick = (now: number) => {
      const elapsed = now - start
      const lineCount =
        elapsed < BOOT.termStart
          ? 0
          : Math.min(BOOT_LINES.length, 1 + Math.floor((elapsed - BOOT.termStart) / BOOT.lineEvery))
      if (lineCount !== shownLines) {
        shownLines = lineCount
        setLines(lineCount)
        setStage((current) => (current === 'crt' ? 'terminal' : current))
        bootSound.play('tick')
      }
      // Real loading drives progress; the time floor only stops it finishing before 2.2 s.
      const progress = elapsed >= BOOT.maxWait ? 1 : Math.min(tracker.progress(), elapsed / BOOT.minLoad)
      draw(progress, elapsed)
      if (!granted && progress >= 1) {
        granted = true
        setStage('granted')
        bootSound.play('zap')
        timers.push(window.setTimeout(() => bootSound.play('clunk'), 200))
        timers.push(window.setTimeout(openDoors, BOOT.grantedHold))
        return
      }
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)

    const onKey = () => openDoors()
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Element && event.target.closest('.boot__sound')) return
      openDoors()
    }
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('pointerdown', onPointer, true)
    window.addEventListener('wheel', onKey, { passive: true })

    return () => {
      window.cancelAnimationFrame(frame)
      for (const timer of timers) window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('pointerdown', onPointer, true)
      window.removeEventListener('wheel', onKey)
      if (!finished) delete html.dataset.boot
    }
  }, [])

  const unlocked = stage === 'granted' || stage === 'doors'
  return (
    <div ref={rootRef} className="boot" data-stage={stage}>
      <div className="boot__door boot__door--top" aria-hidden="true" />
      <div className="boot__door boot__door--bottom" aria-hidden="true" />

      <div className="boot__screen" aria-hidden="true">
        <div className="boot__crt">
          <div className="boot__hex">
            <HexDump />
            <HexDump />
          </div>
          <div className="boot__layout">
            <div className="boot__terminal">
              {BOOT_LINES.slice(0, lines).map((line, index) => (
                <TerminalLine key={line.label} line={line} current={index === lines - 1 && !unlocked} />
              ))}
            </div>
            <div className="boot__lock">
              <span className="boot__ring boot__ring--a" />
              <span className="boot__ring boot__ring--b" />
              <PadlockGlyph className="boot__padlock" />
              <span className="boot__beam" />
              <p className="boot__lock-label">{unlocked ? 'unlocked' : 'scanning lock…'}</p>
            </div>
            <div className="boot__footer">
              <p className="boot__name">{BOOT_NAME}</p>
              <div className="boot__progress">
                <span className="boot__track">
                  <span className="boot__bar" />
                </span>
                <span className="boot__percent" data-percent="">
                  0%
                </span>
              </div>
            </div>
          </div>
          <span className="boot__flash" />
          <span className="boot__scanlines" />
        </div>
      </div>

      <div className="boot__granted" aria-hidden="true">
        {unlocked && (
          <p className="boot__granted-text" data-text="ACCESS GRANTED">
            <span className="chrome-text">ACCESS GRANTED</span>
          </p>
        )}
      </div>

      <div className="boot__controls">
        <button
          type="button"
          className="boot__sound"
          aria-pressed={soundOn}
          onClick={() => {
            bootSound.setEnabled(!soundOn)
            setSoundOn(!soundOn)
          }}
        >
          sound: {soundOn ? 'on' : 'off'}
        </button>
        <button type="button" className="boot__skip" aria-label="Skip intro" onClick={() => skipRef.current()}>
          Skip ›
        </button>
      </div>
    </div>
  )
}

function TerminalLine({ line, current }: { line: BootLine; current: boolean }) {
  return (
    <p className="boot__line">
      <span className="boot__prompt">&gt;</span>
      <span className="boot__label">{line.label}</span>
      <span className="boot__leader" />
      <span className={`boot__status boot__status--${line.status.toLowerCase()}`}>
        [ {line.status === 'PROGRESS' ? <span data-percent="">0%</span> : line.status} ]
      </span>
      {current && <span className="boot__cursor" />}
    </p>
  )
}

const hexByte = (row: number, column: number) =>
  (((row * 2654435761 + column * 40503) >>> 7) & 0xff).toString(16).padStart(2, '0')

function HexDump() {
  return (
    <pre className="boot__hexdump">
      {Array.from({ length: HEX_ROWS }, (_, row) => {
        const offset = (row * 16).toString(16).padStart(8, '0')
        const bytes = Array.from({ length: 16 }, (_, column) => hexByte(row, column)).join(' ')
        return `${offset}  ${bytes}\n`
      }).join('')}
    </pre>
  )
}
