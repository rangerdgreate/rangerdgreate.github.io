import { expect, test } from '@playwright/test'

test.describe('system prefers dark', () => {
  test.use({ colorScheme: 'dark' })

  test('defaults to the dark red-team theme', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.getByRole('button', { name: /switch to blue team/ })).toContainText('red team')
  })

  test('toggle switches to the light blue-team theme and persists across reloads', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /switch to blue team/ }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.getByRole('button', { name: /switch to red team/ })).toContainText('blue team')
    expect(await page.evaluate(() => localStorage.getItem('rw.theme'))).toBe('light')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  })

  test('theme toggle still works when storage throws', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.addInitScript(() => {
      Storage.prototype.getItem = () => {
        throw new Error('storage blocked')
      }
      Storage.prototype.setItem = () => {
        throw new Error('storage blocked')
      }
    })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ranger Wagayen')
    await page.getByRole('button', { name: /switch to blue team/ }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    expect(errors).toEqual([])
  })
})

test.describe('system prefers light', () => {
  test.use({ colorScheme: 'light' })

  test('first visit follows prefers-color-scheme', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  })

  test('a saved choice wins over the system preference', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('rw.theme', 'dark'))
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  })
})
