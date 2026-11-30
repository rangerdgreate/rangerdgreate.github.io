import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'no-preference' })

const boot = (page: import('@playwright/test').Page) => page.locator('.boot')

test('boot plays on first visit, grants access, and opens the doors onto the page', async ({ page }) => {
  await page.goto('/')
  await expect(boot(page)).toBeVisible()
  await expect(page.locator('.boot__screen')).toContainText('initializing ranger.sec kernel')
  await expect(page.locator('.boot__screen')).toContainText('arming honeypot: webguard')
  await expect(page.locator('.boot__granted')).toContainText('ACCESS GRANTED', { timeout: 9000 })
  await expect(boot(page)).toHaveCount(0, { timeout: 9000 })
  await expect(page.locator('html')).not.toHaveAttribute('data-boot', /.*/)
  await expect(page.getByRole('status').filter({ hasText: 'Portfolio loaded' })).toHaveCount(1)
})

test('page content is in the DOM underneath the boot overlay', async ({ page }) => {
  await page.goto('/')
  await expect(boot(page)).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ranger Wagayen')
  await expect(page.locator('.boot__screen')).toHaveAttribute('aria-hidden', 'true')
  await expect(page.getByRole('status').filter({ hasText: 'Loading portfolio' })).toHaveCount(1)
})

test('the skip button jumps straight to the doors', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Skip intro' }).click()
  await expect(page.locator('.boot')).toHaveAttribute('data-stage', 'doors')
  await expect(boot(page)).toHaveCount(0, { timeout: 1600 })
})

test('any key skips the boot', async ({ page }) => {
  await page.goto('/')
  await expect(boot(page)).toBeVisible()
  await page.keyboard.press('x')
  await expect(boot(page)).toHaveCount(0, { timeout: 1600 })
})

test('the sound toggle does not skip the boot and is off by default', async ({ page }) => {
  await page.goto('/')
  const sound = page.getByRole('button', { name: /sound/i })
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.boot')).not.toHaveAttribute('data-stage', 'doors')
})

test('boot plays only once per session', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Skip intro' }).click()
  await expect(boot(page)).toHaveCount(0, { timeout: 1600 })
  await page.reload()
  await expect(page.locator('html')).not.toHaveAttribute('data-boot', /.*/)
  await page.waitForTimeout(400)
  await expect(boot(page)).toHaveCount(0)
})

test('the boot can be replayed on request', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Skip intro' }).click()
  await expect(boot(page)).toHaveCount(0, { timeout: 1600 })
  await page.evaluate(() => window.dispatchEvent(new Event('rw:boot')))
  await expect(boot(page)).toBeVisible()
})

test('deep links, case studies and blocked storage skip the boot', async ({ page }) => {
  for (const path of ['/#work', '/work/cyberscan/']) {
    await page.goto(path)
    await page.waitForTimeout(300)
    await expect(boot(page)).toHaveCount(0)
  }
  const blocked = await page.context().newPage()
  await blocked.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error('blocked')
    }
  })
  await blocked.goto('/')
  await blocked.waitForTimeout(300)
  await expect(boot(blocked)).toHaveCount(0)
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('skips the boot entirely', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).not.toHaveAttribute('data-boot', /.*/)
    await page.waitForTimeout(300)
    await expect(boot(page)).toHaveCount(0)
  })
})

test('the black pending layer fades by itself if the JavaScript never runs', async ({ page }) => {
  await page.route('**/assets/*.js', (route) => route.abort())
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-boot', 'pending')
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.body, '::after').opacity), { timeout: 9000 })
    .toBe('0')
})

test('the boot proceeds when an asset stalls', async ({ page }) => {
  await page.route('**/*.woff2', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 20_000))
    await route.continue().catch(() => {})
  })
  await page.goto('/', { waitUntil: 'commit' })
  await expect(boot(page)).toBeVisible({ timeout: 5000 })
  await expect(page.locator('.boot__granted')).toContainText('ACCESS GRANTED', { timeout: 10_000 })
  await expect(boot(page)).toHaveCount(0, { timeout: 12_000 })
})

test('the largest contentful paint is page content, not the boot overlay', async ({ page }) => {
  await page.goto('/')
  await expect(boot(page)).toHaveCount(0, { timeout: 9000 })
  const lcpInBoot = await page.evaluate(
    () =>
      new Promise<boolean | null>((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries() as (PerformanceEntry & { element?: Element | null })[]
          const last = entries[entries.length - 1]
          resolve(last?.element ? Boolean(last.element.closest('.boot')) : null)
        }).observe({ type: 'largest-contentful-paint', buffered: true })
      }),
  )
  expect(lcpInBoot).toBe(false)
})

test('the page passes axe while the boot is on screen', async ({ page }) => {
  const { default: AxeBuilder } = await import('@axe-core/playwright')
  await page.goto('/')
  await expect(page.locator('.boot__line').first()).toBeVisible()
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual([])
})
