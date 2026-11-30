// QA screenshots of the production preview (run `npm run preview` first).
// Usage: node scripts/capture.mjs [outDir]
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const out = process.argv[2] || 'artifacts/screens'
const base = process.env.CAPTURE_URL || 'http://127.0.0.1:4173'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge' })
try {
  for (const theme of ['dark', 'light']) {
    for (const [name, viewport] of [
      ['desktop', { width: 1440, height: 900 }],
      ['mobile', { width: 390, height: 844 }],
    ]) {
      const page = await browser.newPage({ viewport, colorScheme: theme, reducedMotion: 'reduce', deviceScaleFactor: 1 })
      await page.goto(base)
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: `${out}/${name}-${theme}-full.png`, fullPage: true })
      await page.screenshot({ path: `${out}/${name}-${theme}-top.png` })
      if (name === 'desktop') {
        await page.goto(`${base}/work/shopora/`)
        await page.evaluate(() => document.fonts.ready)
        await page.screenshot({ path: `${out}/case-${theme}.png`, fullPage: true })
      }
      await page.close()
    }
  }
  console.log(`Saved screenshots to ${out}`)
} finally {
  await browser.close()
}
