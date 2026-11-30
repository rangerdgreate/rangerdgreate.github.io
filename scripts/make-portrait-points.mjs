// Turns the portrait into particle data for the intro (public/assets/portrait-points.bin).
// Runs once in a real browser canvas; the output is committed. Re-run after changing the photo:
//   node scripts/make-portrait-points.mjs
// It also writes artifacts/portrait-mask.png and artifacts/portrait-points-preview.png for review.
import { chromium } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const SOURCE = 'public/assets/ranger-portrait-640.webp'
const OUTPUT = 'public/assets/portrait-points.bin'
const COLS = 200
const ROWS = 250

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge' })
try {
  const page = await browser.newPage()
  const source = `data:image/webp;base64,${readFileSync(SOURCE).toString('base64')}`
  const result = await page.evaluate(
    async ({ source, COLS, ROWS }) => {
      const image = new Image()
      image.src = source
      await image.decode()
      // Analysis grid at 2× the particle grid.
      const W = COLS * 2
      const H = ROWS * 2
      const canvas = document.createElement('canvas')
      canvas.width = W
      canvas.height = H
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(image, 0, 0, W, H)
      const { data } = ctx.getImageData(0, 0, W, H)
      const lum = new Float32Array(W * H)
      for (let i = 0; i < W * H; i++)
        lum[i] = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255
      const dist = (a, b) =>
        Math.hypot(data[a * 4] - data[b * 4], data[a * 4 + 1] - data[b * 4 + 1], data[a * 4 + 2] - data[b * 4 + 2])

      // 1. Flood-fill the smooth studio background inward from the top and upper sides.
      const background = new Uint8Array(W * H)
      const queue = []
      const seed = (x, y) => {
        const i = y * W + x
        if (!background[i] && lum[i] > 0.3) {
          background[i] = 1
          queue.push(i)
        }
      }
      for (let x = 0; x < W; x++) seed(x, 0)
      for (let y = 0; y < H * 0.55; y++) {
        seed(0, y)
        seed(W - 1, y)
      }
      while (queue.length) {
        const i = queue.pop()
        const x = i % W
        const y = (i / W) | 0
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx
          const ny = y + dy
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue
          const n = ny * W + nx
          if (background[n] || lum[n] < 0.2 || dist(i, n) > 13) continue
          background[n] = 1
          queue.push(n)
        }
      }

      // 2. Keep the largest connected foreground region (drops stray specks).
      const label = new Int32Array(W * H).fill(-1)
      let best = -1
      let bestSize = 0
      for (let start = 0; start < W * H; start++) {
        if (background[start] || label[start] >= 0) continue
        const stack = [start]
        label[start] = start
        let size = 0
        while (stack.length) {
          const i = stack.pop()
          size++
          const x = i % W
          const y = (i / W) | 0
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx
            const ny = y + dy
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue
            const n = ny * W + nx
            if (background[n] || label[n] >= 0) continue
            label[n] = start
            stack.push(n)
          }
        }
        if (size > bestSize) {
          bestSize = size
          best = start
        }
      }
      const person = new Uint8Array(W * H)
      for (let i = 0; i < W * H; i++) person[i] = label[i] === best ? 1 : 0

      // 3. Sobel edges on luminance.
      const edge = new Float32Array(W * H)
      let maxEdge = 0
      for (let y = 1; y < H - 1; y++)
        for (let x = 1; x < W - 1; x++) {
          const at = (dx, dy) => lum[(y + dy) * W + x + dx]
          const gx = at(1, -1) + 2 * at(1, 0) + at(1, 1) - at(-1, -1) - 2 * at(-1, 0) - at(-1, 1)
          const gy = at(-1, 1) + 2 * at(0, 1) + at(1, 1) - at(-1, -1) - 2 * at(0, -1) - at(1, -1)
          const g = Math.hypot(gx, gy)
          edge[y * W + x] = g
          if (g > maxEdge) maxEdge = g
        }

      // 4. Sample the particle grid inside the person, stretch contrast, thin out dark areas.
      const cells = []
      const lums = []
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++) {
          let inside = 0
          let l = 0
          let e = 0
          for (let dy = 0; dy < 2; dy++)
            for (let dx = 0; dx < 2; dx++) {
              const i = (r * 2 + dy) * W + c * 2 + dx
              inside += person[i]
              l += lum[i]
              e = Math.max(e, edge[i])
            }
          if (inside < 3) continue
          cells.push([c, r, l / 4, e / maxEdge])
          lums.push(l / 4)
        }
      lums.sort((a, b) => a - b)
      const lo = lums[Math.floor(lums.length * 0.04)]
      const hi = lums[Math.floor(lums.length * 0.97)]
      const hash = (c, r) => {
        let h = (c * 374761393 + r * 668265263) | 0
        h = Math.imul(h ^ (h >>> 13), 1274126177)
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296
      }
      const points = []
      for (const [c, r, l, e] of cells) {
        // Gamma > 1 separates facial features from the evenly lit skin.
        const ln = Math.pow(Math.min(1, Math.max(0, (l - lo) / (hi - lo))), 1.5)
        const en = Math.min(1, Math.pow(e, 0.7) * 1.2)
        const keep = 0.24 + 0.76 * Math.max(ln, en * 0.85)
        if (hash(c, r) > keep) continue
        points.push(c, r, Math.round(ln * 255), Math.round(en * 255))
      }

      // Previews for a human check.
      const mask = document.createElement('canvas')
      mask.width = W
      mask.height = H
      const mctx = mask.getContext('2d')
      const mdata = mctx.createImageData(W, H)
      for (let i = 0; i < W * H; i++) {
        const v = person[i] ? 255 : 0
        mdata.data.set([v, v, v, 255], i * 4)
      }
      mctx.putImageData(mdata, 0, 0)
      const preview = document.createElement('canvas')
      preview.width = COLS * 4
      preview.height = ROWS * 4
      const pctx = preview.getContext('2d')
      pctx.fillStyle = '#04060B'
      pctx.fillRect(0, 0, preview.width, preview.height)
      for (let i = 0; i < points.length; i += 4) {
        const alpha = 0.25 + 0.75 * Math.max(points[i + 2], points[i + 3]) / 255
        pctx.fillStyle = `rgba(120, 160, 255, ${alpha})`
        pctx.beginPath()
        pctx.arc(points[i] * 4 + 2, points[i + 1] * 4 + 2, 1.1 + alpha, 0, Math.PI * 2)
        pctx.fill()
      }
      return { points, mask: mask.toDataURL('image/png'), preview: preview.toDataURL('image/png') }
    },
    { source, COLS, ROWS },
  )

  const count = result.points.length / 4
  const buffer = Buffer.alloc(12 + result.points.length)
  buffer.write('RWPT', 0, 'ascii')
  buffer.writeUInt16LE(COLS, 4)
  buffer.writeUInt16LE(ROWS, 6)
  buffer.writeUInt32LE(count, 8)
  Buffer.from(result.points).copy(buffer, 12)
  writeFileSync(OUTPUT, buffer)
  mkdirSync('artifacts', { recursive: true })
  writeFileSync('artifacts/portrait-mask.png', Buffer.from(result.mask.split(',')[1], 'base64'))
  writeFileSync('artifacts/portrait-points-preview.png', Buffer.from(result.preview.split(',')[1], 'base64'))
  console.log(`Wrote ${count} points (${buffer.length} bytes) to ${OUTPUT}`)
} finally {
  await browser.close()
}
