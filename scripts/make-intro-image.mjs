// Makes the intro's duotone base image: grayscale (the page tints it blue), 480×600, light.
// It's the page's largest paint, so every kilobyte here is LCP time on a phone.
//   node scripts/make-intro-image.mjs
import { chromium } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'

const SOURCE = 'public/assets/ranger-portrait-640.webp'
const OUTPUT = 'public/assets/intro-portrait-480.webp'

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge' })
try {
  const page = await browser.newPage()
  const webp = await page.evaluate(async (source) => {
    const image = new Image()
    image.src = source
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 480
    canvas.height = 600
    const context = canvas.getContext('2d')
    context.filter = 'grayscale(1) contrast(1.2)'
    context.drawImage(image, 0, 0, 480, 600)
    return canvas.toDataURL('image/webp', 0.55)
  }, `data:image/webp;base64,${readFileSync(SOURCE).toString('base64')}`)
  const bytes = Buffer.from(webp.split(',')[1], 'base64')
  writeFileSync(OUTPUT, bytes)
  console.log(`Wrote ${OUTPUT} (${(bytes.length / 1024).toFixed(1)} KB)`)
} finally {
  await browser.close()
}
