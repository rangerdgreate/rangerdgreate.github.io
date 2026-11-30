// Captures the real 3D lock scene as static posters (dark + light) for visitors without WebGL,
// with reduced motion, or without JavaScript. Needs `npm run preview` running. Re-run after
// changing the scene:  node scripts/capture-poster.mjs
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'

const BASE = process.env.CAPTURE_URL || 'http://127.0.0.1:4173'
const SIZE = 640
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge',
  args: ['--ignore-gpu-blocklist', '--enable-gpu'],
})
try {
  for (const theme of ['dark', 'light']) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 1.5,
      colorScheme: theme,
      reducedMotion: 'no-preference',
    })
    await page.addInitScript(() => sessionStorage.setItem('rw.boot.seen', '1'))
    await page.goto(BASE)
    await page.waitForSelector('html[data-scene="on"]', { timeout: 30_000 })
    await page.evaluate(() => document.getElementById('lock').scrollIntoView({ block: 'center', behavior: 'instant' }))
    // Hide everything but the canvas, and capture before the first attack flies in.
    // Through the DOM, not a <style> tag: the site's CSP (style-src 'self') blocks injected styles.
    await page.evaluate(() => {
      for (const element of document.querySelectorAll('main, header, .scene-labels')) element.style.visibility = 'hidden'
    })
    await page.waitForTimeout(1500)
    const box = await page.evaluate((size) => {
      const stage = document.querySelector('.lock__stage').getBoundingClientRect()
      const centreX = stage.left + stage.width / 2
      const centreY = stage.top + stage.height / 2
      return { x: centreX - size / 2, y: centreY - size / 2, width: size, height: size }
    }, SIZE)
    const png = await page.screenshot({ clip: box })
    const webp = await page.evaluate(async (dataUrl) => {
      const image = new Image()
      image.src = dataUrl
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      canvas.getContext('2d').drawImage(image, 0, 0)
      return canvas.toDataURL('image/webp', 0.8)
    }, `data:image/png;base64,${png.toString('base64')}`)
    const file = `public/assets/lock-poster-${theme}.webp`
    writeFileSync(file, Buffer.from(webp.split(',')[1], 'base64'))
    console.log(`Saved ${file}`)
    await page.close()
  }
} finally {
  await browser.close()
}
