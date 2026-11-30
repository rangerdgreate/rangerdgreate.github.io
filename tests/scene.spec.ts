import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { skipBoot } from './helpers'

test.use({ reducedMotion: 'no-preference' })

const STAGE_CHUNK = /\/assets\/Stage-[\w-]+\.js$/

const collectErrors = (page: Page) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

const disableWebGL = () => {
  const original = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    if (/webgl/i.test(type)) return null
    return (original as (...args: unknown[]) => unknown).call(this, type, ...rest)
  } as typeof original
}

const centerLock = (page: Page) =>
  page.evaluate(() => document.getElementById('lock')!.scrollIntoView({ block: 'center', behavior: 'instant' }))

test('the WebGL scene mounts behind the page and the portrait assembles', async ({ page }) => {
  const errors = collectErrors(page)
  await skipBoot(page)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 })
  await expect(page.locator('.stage canvas')).toHaveCount(1)
  await expect(page.locator('.stage')).toHaveAttribute('aria-hidden', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-portrait', 'assembled', { timeout: 10_000 })
  expect(errors).toEqual([])
})

test('the attack counter increments while the lock is on screen', async ({ page }) => {
  await skipBoot(page)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 })
  await centerLock(page)
  await expect.poll(() => page.locator('.lock__count').textContent(), { timeout: 15_000 }).not.toBe('0')
})

test('project labels follow the network nodes on screen', async ({ page }) => {
  await skipBoot(page)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 })
  await centerLock(page)
  const label = page.locator('.scene-label', { hasText: 'CyberScan' })
  await expect(label).toHaveCount(1)
  await expect.poll(() => label.evaluate((el) => getComputedStyle(el).transform), { timeout: 10_000 }).not.toBe('none')
})

test('the boot waits for the 3D chunk but proceeds when it stalls', async ({ page }) => {
  await page.route(STAGE_CHUNK, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 20_000))
    await route.continue().catch(() => {})
  })
  await page.goto('/')
  await expect(page.locator('.boot')).toBeVisible()
  await expect(page.locator('.boot')).toHaveCount(0, { timeout: 12_000 })
})

test('falls back to the poster when WebGL is unavailable', async ({ page }) => {
  // The page no longer probes for a WebGL context up front (that cost a long task on every
  // visit); the real renderer's failure is caught and the poster takes over.
  const errors = collectErrors(page)
  await page.addInitScript(disableWebGL)
  await skipBoot(page)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'off', { timeout: 15_000 })
  await centerLock(page)
  await expect(page.locator('.lock__poster:visible')).toHaveCount(1)
  await expect(page.locator('.stage canvas')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('a lost WebGL context falls back to the poster without errors', async ({ page }) => {
  const errors = collectErrors(page)
  await skipBoot(page)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 })
  await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('.stage canvas')!
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  })
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'lost')
  await centerLock(page)
  await expect(page.locator('.lock__poster:visible')).toHaveCount(1)
  expect(errors).toEqual([])
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('never requests the 3D chunk or the particle data', async ({ page }) => {
    const requests: string[] = []
    page.on('request', (request) => {
      if (STAGE_CHUNK.test(request.url()) || request.url().includes('portrait-points')) requests.push(request.url())
    })
    await page.goto('/')
    await page.waitForTimeout(2500)
    expect(requests).toEqual([])
    await expect(page.locator('html')).toHaveAttribute('data-scene', 'off')
  })
})

test('the 3D code stays under 250 KB gzipped', () => {
  test.skip(!existsSync('dist/assets'), 'Run npm run build first')
  const chunks = readdirSync('dist/assets').filter((file) => /^(Stage|three|scene)[-.].*\.js$/.test(file))
  expect(chunks.length).toBeGreaterThan(0)
  const gzipped = chunks.reduce((total, file) => total + gzipSync(readFileSync(`dist/assets/${file}`)).length, 0)
  console.log(`3D chunks ${chunks.join(', ')}: ${(gzipped / 1024).toFixed(1)} KB gzipped`)
  expect(gzipped).toBeLessThanOrEqual(250 * 1024)
})

test('WebGL visitors never download the lock poster', async ({ page }) => {
  const posters: string[] = []
  page.on('request', (request) => request.url().includes('lock-poster') && posters.push(request.url()))
  await skipBoot(page)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 })
  await centerLock(page)
  await page.waitForTimeout(800)
  expect(posters).toEqual([])
})

test('switching theme while the scene runs keeps rendering without errors', async ({ page }) => {
  const errors = collectErrors(page)
  await skipBoot(page)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 })
  await page.getByRole('button', { name: /switch to blue team/ }).click()
  await page.waitForTimeout(500)
  await page.getByRole('button', { name: /switch to red team/ }).click()
  await page.waitForTimeout(500)
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on')
  expect(errors).toEqual([])
})
