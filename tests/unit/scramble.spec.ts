import { expect, test } from '@playwright/test'
import { SCRAMBLE_GLYPHS, scrambleTo } from '../../src/boot/scramble'

const NAME = 'RANGER WAGAYEN'

test('scramble resolves fully to the target at progress 1', () => {
  expect(scrambleTo(NAME, 1, 7)).toBe(NAME)
})

test('scramble keeps the target length and spaces at every progress', () => {
  for (const progress of [0, 0.2, 0.5, 0.9]) {
    const result = scrambleTo(NAME, progress, 3)
    expect(result).toHaveLength(NAME.length)
    expect(result[6]).toBe(' ')
  }
})

test('scramble reveals the target left to right', () => {
  const result = scrambleTo(NAME, 0.5, 11)
  expect(result.slice(0, 7)).toBe(NAME.slice(0, 7))
  for (const char of result.slice(7).replace(/ /g, '')) expect(SCRAMBLE_GLYPHS).toContain(char)
})

test('scramble is deterministic for the same seed and changes with the seed', () => {
  expect(scrambleTo(NAME, 0.1, 42)).toBe(scrambleTo(NAME, 0.1, 42))
  expect(scrambleTo(NAME, 0, 1)).not.toBe(scrambleTo(NAME, 0, 2))
})
