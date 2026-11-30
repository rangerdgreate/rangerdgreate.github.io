export const SCRAMBLE_GLYPHS = '#$%&*01<>/ABCDEF'

// Small integer hash so the noise is stable for a given (seed, index) pair.
const noise = (seed: number, index: number) => {
  let x = (seed * 374761393 + index * 668265263) | 0
  x = Math.imul(x ^ (x >>> 13), 1274126177)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

/**
 * Resolves `target` left to right: the first `progress × length` characters are real,
 * the rest are glyphs from SCRAMBLE_GLYPHS. Spaces stay spaces so word shapes read early.
 */
export const scrambleTo = (target: string, progress: number, seed: number): string => {
  const revealed = Math.floor(Math.min(1, Math.max(0, progress)) * target.length)
  let result = ''
  for (let index = 0; index < target.length; index++) {
    const char = target[index]!
    if (index < revealed || char === ' ') result += char
    else result += SCRAMBLE_GLYPHS[Math.floor(noise(seed, index) * SCRAMBLE_GLYPHS.length)]
  }
  return result
}
