import { expect, test } from '@playwright/test'
import { parsePortraitPoints } from '../../src/scene/points'

const build = (magic: string, cols: number, rows: number, points: number[][]) => {
  const buffer = new ArrayBuffer(12 + points.length * 4)
  const view = new DataView(buffer)
  for (let i = 0; i < 4; i++) view.setUint8(i, magic.charCodeAt(i))
  view.setUint16(4, cols, true)
  view.setUint16(6, rows, true)
  view.setUint32(8, points.length, true)
  points.forEach((point, index) => point.forEach((value, k) => view.setUint8(12 + index * 4 + k, value)))
  return buffer
}

test('parses the grid size and every point', () => {
  const parsed = parsePortraitPoints(build('RWPT', 160, 200, [[1, 2, 255, 0], [159, 199, 10, 200]]))
  expect(parsed.cols).toBe(160)
  expect(parsed.rows).toBe(200)
  expect(parsed.count).toBe(2)
  expect([...parsed.data]).toEqual([1, 2, 255, 0, 159, 199, 10, 200])
})

test('rejects a file with the wrong signature', () => {
  expect(() => parsePortraitPoints(build('NOPE', 1, 1, [[0, 0, 0, 0]]))).toThrow(/signature/)
})

test('rejects a truncated file', () => {
  const buffer = build('RWPT', 4, 4, [[0, 0, 0, 0], [1, 1, 1, 1]])
  expect(() => parsePortraitPoints(buffer.slice(0, buffer.byteLength - 3))).toThrow(/truncated/)
})
