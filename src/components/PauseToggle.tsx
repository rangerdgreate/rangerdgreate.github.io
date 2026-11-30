import { setPaused, usePaused } from '../features/motionPause'

/** Pauses every animation that runs on its own (orbit, 3D scene, glows). Remembered. */
export function PauseToggle() {
  const paused = usePaused()
  return (
    <button type="button" className="pause-toggle" aria-pressed={paused} onClick={() => setPaused(!paused)}>
      <span aria-hidden="true">{paused ? '▶' : '⏸'}</span>
      <span className="sr-only">Pause animations</span>
    </button>
  )
}
