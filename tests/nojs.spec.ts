import { expect, test } from '@playwright/test'

test.use({ javaScriptEnabled: false })

const SECTION_HEADINGS = [
  'Nothing Gets In.',
  'The defender behind the lock.',
  'Work',
  'Try it yourself.',
  'Experience',
  'Tools + Skills',
  'Proof',
  'Let’s Collaborate.',
]

test('home renders all content without JavaScript', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ranger Wagayen')
  await expect(page.locator('#intro')).toContainText(
    'Computer Security student · I build web systems, then attack them before anyone else can.',
  )
  for (const name of SECTION_HEADINGS)
    await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /Verify Credential/ })).toHaveCount(3)
  await expect(page.locator('#contact')).toContainText('wagayenranger@gmail.com')
})

test('case study page renders without JavaScript', async ({ page }) => {
  await page.goto('/work/shopora/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Shopora')
  await expect(page.locator('.case-study')).toContainText('Electronic payments are simulated')
})

test('the 404 page renders without JavaScript', async ({ page }) => {
  await page.goto('/404.html')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Access denied')
  await expect(page.getByRole('link', { name: /Return home/ })).toHaveAttribute('href', '/')
})

test('the About portrait still shows without JavaScript', async ({ page }) => {
  await page.goto('/#about')
  const photos = page.getByRole('img', { name: /Professional portrait of Ranger Aganon F. Wagayen/ })
  await expect(photos.filter({ visible: true })).toHaveCount(1)
  await expect
    .poll(() => photos.filter({ visible: true }).evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0)
})
