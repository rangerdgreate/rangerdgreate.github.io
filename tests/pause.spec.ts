import { expect, test } from '@playwright/test'
import { skipBoot } from './helpers'

test.use({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } })

const pauseButton = (page: import('@playwright/test').Page) =>
  page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Pause animations' })

test('the pause control stops looping animations and is remembered', async ({ page }) => {
  await skipBoot(page)
  await page.goto('/')
  const button = pauseButton(page)
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-paused', 'on')
  await page.evaluate(() => document.querySelector('.chips')!.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect.poll(() => page.locator('.chips').evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-paused', 'on')
  await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'true')
  await pauseButton(page).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-paused', /.*/)
})

test('a paused visitor gets no boot sequence', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rw.paused', 'on'))
  await page.goto('/')
  // Checked once, straight away: a retrying assertion would pass after a boot simply finished.
  expect(await page.evaluate(() => document.documentElement.dataset.boot ?? null)).toBeNull()
  expect(await page.locator('.boot').count()).toBe(0)
})

test('paused, the 3D scene stops animating on its own', async ({ page }) => {
  await skipBoot(page)
  await page.addInitScript(() => localStorage.setItem('rw.paused', 'on'))
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'on', { timeout: 15_000 })
  await page.evaluate(() => document.getElementById('lock')!.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(7000)
  await expect(page.locator('.lock__count')).toHaveText('0')
})
