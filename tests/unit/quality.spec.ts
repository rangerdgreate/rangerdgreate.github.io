import { expect, test } from '@playwright/test'
import { createQuality } from '../../src/scene/quality'
import type { QualityLevel } from '../../src/scene/quality'

const run = (monitor: { sample: (dt: number) => void }, frameMs: number, totalMs: number) => {
  for (let elapsed = 0; elapsed < totalMs; elapsed += frameMs) monitor.sample(frameMs)
}

const setup = () => {
  const changes: QualityLevel[] = []
  const monitor = createQuality({ maxDpr: 2, onChange: (level) => changes.push(level) })
  return { monitor, changes }
}

test('stays at full quality at 60 fps', () => {
  const { monitor, changes } = setup()
  run(monitor, 16.7, 10_000)
  expect(changes).toEqual([])
  expect(monitor.level()).toEqual({ dpr: 2, particles: 1, bloom: true })
})

test('lowers the pixel ratio after 2 s below 45 fps', () => {
  const { monitor, changes } = setup()
  run(monitor, 30, 2100)
  expect(changes).toEqual([{ dpr: 1.5, particles: 1, bloom: true }])
})

test('keeps stepping down while slow: pixel ratio, then particles, then bloom', () => {
  const { monitor, changes } = setup()
  run(monitor, 30, 12_000)
  expect(changes).toEqual([
    { dpr: 1.5, particles: 1, bloom: true },
    { dpr: 1, particles: 0.5, bloom: true },
    { dpr: 1, particles: 0.5, bloom: false },
  ])
})

test('a short stutter does not lower quality', () => {
  const { monitor, changes } = setup()
  run(monitor, 30, 1500)
  run(monitor, 16.7, 1000)
  run(monitor, 30, 1500)
  expect(changes).toEqual([])
})

test('never steps back up within a visit', () => {
  const { monitor, changes } = setup()
  run(monitor, 30, 2100)
  run(monitor, 16.7, 10_000)
  expect(changes).toHaveLength(1)
})

test('ignores one long frame from a hidden tab', () => {
  const { monitor, changes } = setup()
  monitor.sample(5000)
  run(monitor, 16.7, 1000)
  expect(changes).toEqual([])
})

test('a low starting pixel ratio skips the pixel-ratio step', () => {
  const changes: QualityLevel[] = []
  const monitor = createQuality({ maxDpr: 1, onChange: (level) => changes.push(level) })
  run(monitor, 30, 2100)
  expect(changes).toEqual([{ dpr: 1, particles: 0.5, bloom: true }])
})
