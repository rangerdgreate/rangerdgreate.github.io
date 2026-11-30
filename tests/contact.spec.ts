import { expect, test } from '@playwright/test'

test('the email chip copies the address, sends a packet and confirms', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#contact')
  await page.getByRole('button', { name: /Copy email wagayenranger@gmail\.com/ }).click()
  await expect(page.locator('.copy-status')).toHaveText('Email copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('wagayenranger@gmail.com')
  await expect(page.locator('.contact .packet')).toHaveCount(1)
  await expect(page.getByRole('link', { name: /open your mail app/ })).toHaveAttribute(
    'href',
    'mailto:wagayenranger@gmail.com',
  )
})

test('when copying is blocked the visitor is told how to copy by hand', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('blocked')) },
    })
  })
  await page.goto('/#contact')
  await page.getByRole('button', { name: /Copy email/ }).click()
  await expect(page.locator('.copy-status')).toHaveText('Could not copy. Select the email address to copy it.')
})

test('the LinkedIn chip links safely to the profile in a new tab', async ({ page }) => {
  await page.goto('/#contact')
  const link = page.locator('.chips').getByRole('link', { name: /LinkedIn Ranger Wagayen/ })
  await expect(link).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/ranger-aganon-wagayen-a62798430/',
  )
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
})

test.describe('motion allowed on desktop', () => {
  test.use({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } })

  test('the chips orbit, and pause while hovered or focused', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('rw.boot.seen', '1'))
    await page.goto('/#contact')
    const orbit = page.locator('.chips')
    await expect(orbit).toHaveAttribute('data-orbit', 'on')
    await orbit.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    expect(await orbit.evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none')
    // A moving chip is never "stable" for Playwright's hover(), so point the mouse at it directly.
    const chip = (await page.getByRole('button', { name: /Copy email/ }).boundingBox())!
    await page.mouse.move(chip.x + chip.width / 2, chip.y + chip.height / 2)
    await expect.poll(() => orbit.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused')
    await page.mouse.move(5, 5)
    await page.getByRole('button', { name: /Copy email/ }).focus()
    await expect.poll(() => orbit.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused')
  })
})

test('reduced motion keeps the chips in a still row', async ({ page }) => {
  await page.goto('/#contact')
  expect(await page.locator('.chips').evaluate((el) => getComputedStyle(el).animationName)).toBe('none')
})
