// Prints WCAG contrast ratios for every text/background token pair in both themes.
// Exits non-zero if a text pair is below 4.5:1. Run: node scripts/contrast.mjs
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/design/tokens.css', import.meta.url), 'utf8')
const block = (selector) => {
  const start = css.indexOf(selector)
  if (start < 0) throw new Error(`Missing ${selector} in tokens.css`)
  return css.slice(start, css.indexOf('}', start))
}
const tokens = (selector) =>
  Object.fromEntries([...block(selector).matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]))
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const textTokens = ['text', 'body', 'muted', 'blue', 'red', 'teal']
const surfaces = ['bg', 'surface']
let failed = false
for (const [name, selector] of [['dark', ':root'], ['light', "[data-theme='light']"]]) {
  const t = tokens(selector)
  for (const surface of surfaces)
    for (const text of textTokens) {
      if (!t[text] || !t[surface]) continue
      const r = ratio(t[text], t[surface])
      if (r < 4.5) failed = true
      console.log(`${name.padEnd(5)} ${text.padEnd(6)} on ${surface.padEnd(7)} ${r.toFixed(2)}${r < 4.5 ? '  FAIL' : ''}`)
    }
}
if (failed) process.exitCode = 1
