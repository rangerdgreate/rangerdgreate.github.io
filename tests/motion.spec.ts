import { expect, test } from '@playwright/test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { skipBoot } from './helpers'

const MOTION_CHUNK = /\/assets\/motion-[\w-]+\.js$/

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })

  test.beforeEach(async ({ page }) => {
    await skipBoot(page)
  })

  test('smooth scrolling starts after first paint and nav links still land on their section', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.locator('html')).toHaveClass(/lenis/, { timeout: 10_000 })
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'work', exact: true })
      .click()
    await expect(page).toHaveURL(/#work$/)
    await expect
      .poll(() => page.evaluate(() => Math.round(document.getElementById('work')!.getBoundingClientRect().top)), {
        timeout: 5000,
      })
      .toBeLessThan(140)
  })

  test('the CyberScan layers explode, flag the checks layer, then snap back', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.locator('html')).toHaveClass(/lenis/, { timeout: 10_000 })
    const layers = page.locator('.poster__layers')
    const scrollToProgress = (fraction: number) =>
      page.evaluate((f) => {
        const element = document.querySelector('.poster__layers')!
        const top = element.getBoundingClientRect().top + window.scrollY
        const start = top - window.innerHeight * 0.85
        const end = top + element.getBoundingClientRect().height - window.innerHeight * 0.15
        window.scrollTo({ top: start + (end - start) * f, behavior: 'instant' })
      }, fraction)
    await scrollToProgress(0.3)
    await expect.poll(() => layers.evaluate((el) => getComputedStyle(el).transform), { timeout: 5000 }).not.toBe('none')
    await scrollToProgress(0.62)
    await expect(page.locator('.layer--checks')).toHaveAttribute('data-flagged', 'true', { timeout: 5000 })
    await scrollToProgress(1)
    await expect
      .poll(() => layers.evaluate((el) => getComputedStyle(el).transform), { timeout: 5000 })
      .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/)
  })

  test('the about portrait x-ray split follows the scroll', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveClass(/lenis/, { timeout: 10_000 })
    const figure = page.locator('.portrait-composition')
    // The sweep runs while the portrait's top travels from 75% to 15% of the viewport height.
    const splitWithTopAt = async (fraction: number) => {
      await figure.evaluate((el, f) => {
        const top = el.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top: top - window.innerHeight * f, behavior: 'instant' })
      }, fraction)
      await page.waitForTimeout(700)
      return figure.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--xray-split')))
    }
    const early = await splitWithTopAt(0.72)
    const late = await splitWithTopAt(0.12)
    expect(late).toBeGreaterThan(early + 0.5)
  })

  test('project cards tilt toward the cursor on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/#work')
    const card = page.locator('.project-shopora')
    await card.scrollIntoViewIfNeeded()
    const box = (await card.boundingBox())!
    await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.5)
    await expect
      .poll(() => card.evaluate((el) => parseFloat(el.style.getPropertyValue('--card-ry'))))
      .toBeGreaterThan(1)
  })
})

test('reduced motion keeps layers flat and never loads the motion chunk', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => MOTION_CHUNK.test(request.url()) && requests.push(request.url()))
  await page.goto('/#work')
  await page.waitForTimeout(2000)
  expect(requests).toEqual([])
  await expect(page.locator('html')).not.toHaveClass(/lenis/)
  await expect(page.locator('.poster__layers')).toHaveCSS('transform', 'none')
})

test('the motion chunk stays small', () => {
  test.skip(!existsSync('dist/assets'), 'Run npm run build first')
  const chunks = readdirSync('dist/assets').filter((file) => /^motion-.*\.js$/.test(file))
  expect(chunks).toHaveLength(1)
  const size = gzipSync(readFileSync(`dist/assets/${chunks[0]}`)).length
  console.log(`motion chunk: ${(size / 1024).toFixed(1)} KB gzipped`)
  expect(size).toBeLessThanOrEqual(70 * 1024)
})

test.describe('phase 5 scroll effects', () => {
  test.use({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } })

  test.beforeEach(async ({ page }) => {
    await skipBoot(page)
    await page.goto('/')
    await expect(page.locator('html')).toHaveClass(/lenis/, { timeout: 10_000 })
  })

  const placeTop = (page: import('@playwright/test').Page, selector: string, fraction: number) =>
    page.evaluate(
      ([sel, f]) => {
        const element = document.querySelector(sel as string)!
        const top = element.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top: top - window.innerHeight * (f as number), behavior: 'instant' })
      },
      [selector, fraction] as const,
    )

  test('the experience timeline draws its line as it scrolls', async ({ page }) => {
    const timeline = page.locator('.timeline')
    const progress = () => timeline.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--line-progress')))
    await placeTop(page, '.timeline', 0.85)
    await page.waitForTimeout(600)
    expect(await progress()).toBeLessThan(0.3)
    await placeTop(page, '.timeline', 0.05)
    await expect.poll(progress, { timeout: 5000 }).toBeGreaterThan(0.85)
  })

  test('proof flags flip in when the section arrives', async ({ page }) => {
    const firstFlag = page.locator('.flag').first()
    expect(await firstFlag.evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
    await placeTop(page, '#proof', 0.3)
    await expect.poll(() => firstFlag.evaluate((el) => getComputedStyle(el).opacity), { timeout: 5000 }).toBe('1')
    await expect
      .poll(() => firstFlag.evaluate((el) => getComputedStyle(el).transform), { timeout: 5000 })
      .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/)
  })

  test('the signature draws itself at the end of the page', async ({ page }) => {
    const path = page.locator('.signature path')
    const offset = () => path.evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset))
    expect(await offset()).toBeGreaterThan(0.9)
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
    await expect.poll(offset, { timeout: 6000 }).toBeLessThan(0.01)
  })
})

test('without motion the timeline, flags and signature are simply complete', async ({ page }) => {
  await page.goto('/#proof')
  await expect(page.locator('.flag').first()).toHaveCSS('opacity', '1')
  expect(await page.locator('.signature path').evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset))).toBe(0)
  expect(
    await page.locator('.timeline').evaluate((el) => getComputedStyle(el).getPropertyValue('--line-progress').trim()),
  ).toBe('')
})

test.describe('heading decrypt', () => {
  test.use({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } })

  test('titles decrypt from scrambled glyphs while keeping their real name', async ({ page }) => {
    await skipBoot(page)
    await page.goto('/')
    const heading = page.getByRole('heading', { level: 2, name: 'Nothing Gets In.' })
    const fx = page.locator('#lock-title .decrypt__fx')
    await page.evaluate(() => document.getElementById('lock')!.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect.poll(() => fx.textContent(), { timeout: 3000 }).not.toBe('')
    await expect(heading).toHaveCount(1)
    await expect.poll(() => fx.textContent(), { timeout: 3000 }).toBe('')
    await expect(page.locator('#lock-title .decrypt__real')).toHaveText('Nothing Gets In.')
  })
})

test('reduced motion never scrambles headings', async ({ page }) => {
  await page.goto('/#lock')
  await page.waitForTimeout(800)
  await expect(page.locator('#lock-title .decrypt__fx')).toHaveText('')
})
