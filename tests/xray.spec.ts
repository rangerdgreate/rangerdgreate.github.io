import { expect, test } from '@playwright/test'
import { skipBoot } from './helpers'

test.beforeEach(async ({ page }) => {
  await skipBoot(page)
})

const xrayOn = (page: import('@playwright/test').Page) => expect(page.locator('html')).toHaveAttribute('data-xray', 'on')
const xrayOff = (page: import('@playwright/test').Page) =>
  expect(page.locator('html')).not.toHaveAttribute('data-xray', /.*/)

test('holding Space turns x-ray on without scrolling, and releasing turns it off', async ({ page }) => {
  await page.goto('/')
  await page.locator('#intro h1').click()
  const before = await page.evaluate(() => window.scrollY)
  await page.keyboard.down('Space')
  await xrayOn(page)
  await expect(page.getByRole('status').filter({ hasText: 'X-ray mode on' })).toHaveCount(1)
  await page.keyboard.up('Space')
  await xrayOff(page)
  expect(await page.evaluate(() => window.scrollY)).toBe(before)
})

test('x-ray reveals the annotations', async ({ page }) => {
  await page.goto('/')
  const note = page.locator('.xray-note').first()
  await expect(note).toBeHidden()
  await page.locator('#intro h1').click()
  await page.keyboard.down('Space')
  await expect(note).toBeVisible()
  await page.keyboard.up('Space')
  await expect(note).toBeHidden()
})

test('Space typed in a text field stays a space', async ({ page }) => {
  await page.goto('/#demos')
  const input = page.getByRole('textbox', { name: 'username' })
  await input.click()
  await page.keyboard.press('Space')
  await expect(input).toHaveValue(' ')
  await xrayOff(page)
})

test('Space on a focused button presses the button instead', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.getByRole('button', { name: /switch to blue team/ }).focus()
  await page.keyboard.press('Space')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await xrayOff(page)
})

test('the x-ray pill is a toggle button', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const pill = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: /x-ray/ })
  await expect(pill).toHaveAttribute('aria-pressed', 'false')
  await pill.click()
  await expect(pill).toHaveAttribute('aria-pressed', 'true')
  await xrayOn(page)
  await pill.click()
  await xrayOff(page)
})

test('phones get a floating x-ray button', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const fab = page.locator('.xray-fab')
  await expect(fab).toBeVisible()
  await fab.click()
  await expect(fab).toHaveAttribute('aria-pressed', 'true')
  await xrayOn(page)
})
