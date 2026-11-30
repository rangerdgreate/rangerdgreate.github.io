import { expect, test } from '@playwright/test'

const PAYLOADS: [string, string][] = [
  ["' OR 1=1--", '⛔ BLOCKED · SQL tautology'],
  ['1 UNION SELECT password FROM users', '⛔ BLOCKED · UNION SELECT injection'],
  ['<script>alert(1)</script>', '⛔ BLOCKED · <script> tag'],
  ['<img src=x onerror=alert(1)>', '⛔ BLOCKED · inline event handler (on…=)'],
  ['javascript:alert(1)', '⛔ BLOCKED · javascript: URL'],
  ["O'Brien", '✓ Clean input · accepted'],
]

test('hack this: blocks classic payloads and accepts clean input, announced politely', async ({ page }) => {
  await page.goto('/#demos')
  const input = page.getByRole('textbox', { name: 'username' })
  const result = page.locator('.hack-result')
  await expect(result).toHaveAttribute('aria-live', 'polite')
  for (const [payload, verdict] of PAYLOADS) {
    await input.fill(payload)
    await page.getByRole('button', { name: 'Test input' }).click()
    await expect(result).toHaveText(verdict)
  }
  await input.fill('<script>alert(1)</script>')
  await input.press('Enter')
  await expect(result).toHaveText('⛔ BLOCKED · <script> tag')
})

test('hack this: nothing is sent anywhere when the form is submitted', async ({ page }) => {
  await page.goto('/#demos')
  await page.waitForLoadState('networkidle')
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.getByRole('textbox', { name: 'username' }).fill("' OR 1=1--")
  await page.getByRole('button', { name: 'Test input' }).click()
  await page.waitForTimeout(500)
  expect(requests).toEqual([])
  expect(new URL(page.url()).search).toBe('')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the practice form still cannot send anything (CSP form-action none)', async ({ page }) => {
    const blockedByCsp: string[] = []
    page.on('console', (message) => {
      if (message.text().includes(`violates the following Content Security Policy directive: "form-action 'none'"`))
        blockedByCsp.push(message.text())
    })
    await page.goto('/#demos')
    await page.getByRole('textbox', { name: 'username' }).fill('test')
    // The browser cancels the submission, so don't wait for a navigation that never comes.
    await page.getByRole('button', { name: 'Test input' }).dispatchEvent('click')
    await expect.poll(() => blockedByCsp.length).toBe(1)
    expect(new URL(page.url()).search).toBe('')
  })
})

test('before/after slider: keyboard and drag both reveal the sample findings', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#demos')
  const slider = page.getByRole('slider', { name: 'Reveal findings' })
  const compare = page.locator('.before-after')
  await expect(compare).toContainText('sample data')
  await slider.focus()
  await page.keyboard.press('End')
  await expect(slider).toHaveValue('100')
  await expect(slider).toHaveAttribute('aria-valuetext', 'Findings revealed: 100%')
  await expect.poll(() => compare.evaluate((el) => getComputedStyle(el).getPropertyValue('--split').trim())).toBe('100')
  await page.keyboard.press('Home')
  await expect(slider).toHaveValue('0')
  const box = (await compare.boundingBox())!
  const handle = page.locator('.before-after__handle')
  const grip = (await handle.boundingBox())!
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.75, grip.y + grip.height / 2, { steps: 5 })
  await page.mouse.up()
  await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(65)
})
