import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { existsSync, readFileSync } from 'node:fs'
import { projects } from '../src/data/projects'
import { hasNoHorizontalOverflow, skipBoot } from './helpers'

const SECTIONS = ['intro', 'lock', 'about', 'work', 'demos', 'experience', 'tools', 'proof', 'contact']
const RESUME = 'public/resume/Ranger_Aganon_F_Wagayen_Resume.pdf'
const hasResume = existsSync(RESUME) && readFileSync(RESUME).subarray(0, 5).toString() === '%PDF-'

const axeViolations = async (page: Page) => {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  return result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))
}

test('Shopora card links safely to the verified demo and its case study keeps the honest notes', async ({
  page,
}) => {
  await page.goto('/#work')
  const card = page.locator('.project-shopora')
  const link = card.getByRole('link', { name: /Visit Website/ })
  await expect(link).toHaveCount(1)
  await expect(link).toHaveAttribute('href', 'https://resonant-fudge-df3c7e.netlify.app/')
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(card).toContainText('Private repository')
  await card.getByRole('link', { name: 'Case study: Shopora' }).click()
  await expect(page).toHaveURL(/\/work\/shopora\/$/)
  const caseStudy = page.locator('.case-study')
  await expect(caseStudy.getByRole('link', { name: /Visit Website/ })).toHaveAttribute(
    'href',
    'https://resonant-fudge-df3c7e.netlify.app/',
  )
  await expect(caseStudy).toContainText('frontend-only portfolio demo')
  await expect(caseStudy).toContainText('No real accounts, payments, deliveries, email, or GPS operations')
})

test('all sections and links render with accurate project and resume behavior', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ranger Wagayen')
  await expect(page.locator('h1')).toHaveCount(1)
  for (const id of SECTIONS) await expect(page.locator(`section#${id}`)).toHaveCount(1)
  const badAnchors = await page
    .locator('a[href^="#"], a[href^="/#"]')
    .evaluateAll((anchors) =>
      anchors
        .map((a) => a.getAttribute('href')!.replace(/^\//, ''))
        .filter((href) => !document.getElementById(href.slice(1))),
    )
  expect(badAnchors).toEqual([])
  await expect(page.getByRole('link', { name: /Verify Credential/ })).toHaveCount(3)
  await expect(
    page.locator(
      'a[href*="github.com/rangerdgreate/WebGuard-Capstone"], a[href*="github.com/rangerdgreate/cyberscan"], a[href*="github.com/rangerdgreate/it-business-solutions"]',
    ),
  ).toHaveCount(0)
  if (hasResume) {
    await expect(page.getByRole('link', { name: 'Resume (PDF)' })).toHaveAttribute(
      'href',
      '/resume/Ranger_Aganon_F_Wagayen_Resume.pdf',
    )
    await expect(page.locator('a[download]')).toHaveCount(1)
  } else {
    await expect(page.getByRole('button', { name: 'Resume (print summary)' })).toBeVisible()
    await expect(page.locator('a[download]')).toHaveCount(0)
  }
  await expect(page.getByRole('link', { name: /View on GitHub/ })).toHaveAttribute(
    'href',
    'https://github.com/rangerdgreate/stellarproject2026',
  )
  for (const external of await page.locator('a[target="_blank"]').all())
    await expect(external).toHaveAttribute('rel', 'noopener noreferrer')
  expect(errors).toEqual([])
})

test('every case study page shows its honest notes and links back to the work section', async ({
  page,
}) => {
  for (const project of projects) {
    await page.goto(`/work/${project.id}/`)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(project.name)
    const caseStudy = page.locator('.case-study')
    for (const heading of ['Problem', 'What I built', 'How I secured it', 'What I learned'])
      await expect(caseStudy.getByRole('heading', { level: 2, name: heading })).toBeVisible()
    await expect(caseStudy).toContainText(project.note)
    if (project.id === 'cyberscan') await expect(caseStudy).toContainText('require validation')
    if (project.id === 'shopora') await expect(caseStudy).toContainText('Electronic payments are simulated')
    if (project.id === 'webguard') {
      await expect(caseStudy).toContainText('do not claim to have individually programmed')
      await expect(caseStudy).toContainText('OpenCanary')
    }
    await expect(caseStudy).toContainText('[What I learned — your words]')
  }
  await page.getByRole('link', { name: 'Back to work' }).click()
  await expect(page).toHaveURL(/\/#work$/)
})

test('mobile menu, active section indicator, and narrow layouts work', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  await expect(nav).toBeVisible()
  await nav.getByRole('link', { name: 'work', exact: true }).click()
  await expect(page).toHaveURL(/#work$/)
  await expect(nav).not.toBeVisible()
  // Keyboard activation also avoids automation scrolling a sticky header into view.
  await page.locator('#menu-toggle').focus()
  await page.keyboard.press('Enter')
  await expect(nav.getByRole('link', { name: 'work', exact: true })).toHaveAttribute(
    'aria-current',
    'location',
  )
  await page.keyboard.press('Escape')
  await expect(nav).not.toBeVisible()
  await expect(page.locator('#menu-toggle')).toBeFocused()
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await hasNoHorizontalOverflow(page),
      `No horizontal overflow at ${width}px`,
    ).toBe(true)
  }
})

test('desktop and mobile pages pass automated WCAG A and AA checks in both themes', async ({ page }) => {
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme })
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 1000 })
      await page.goto('/')
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme)
      await page.evaluate(() => document.fonts.ready)
      expect(await axeViolations(page), `${colorScheme} @ ${width}px`).toEqual([])
    }
    await page.goto('/work/cyberscan/')
    expect(await axeViolations(page), `${colorScheme} case study`).toEqual([])
  }
})

test('reduced motion disables decorative motion and print only includes the resume', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.portrait-composition')).not.toHaveAttribute('data-motion', 'enabled')
  await expect(page.locator('.portrait-tilt')).toHaveCSS('transform', 'none')
  await expect(page.locator('.boot')).toHaveCount(0)
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('#resume')).toBeVisible()
  await expect(page.locator('#intro')).not.toBeVisible()
  await expect(page.locator('.site-header')).not.toBeVisible()
  await expect(page.locator('.resume-print-contact')).toBeVisible()
})

test('portrait loads at its original proportions', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#about')
  const photo = page.getByRole('img', { name: /Professional portrait of Ranger Aganon F. Wagayen/ })
  await photo.scrollIntoViewIfNeeded()
  await expect(photo).toBeVisible()
  await expect(photo).toHaveAttribute('width', '1122')
  await expect(photo).toHaveAttribute('height', '1402')
  // The photo loads as it nears the viewport, so wait for its pixels rather than checking once.
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
  await expect(photo).toHaveJSProperty('complete', true)
  expect(await photo.evaluate((image: HTMLImageElement) => image.currentSrc)).toMatch(
    /ranger-portrait-(640|1122)\.webp$/,
  )
  const bounds = await photo.boundingBox()
  expect(bounds!.width / bounds!.height).toBeCloseTo(1122 / 1402, 2)
  await expect(page.locator('#about')).toContainText('Hi, I’m Ranger')
  await expect(page.getByRole('heading', { level: 2, name: 'The defender behind the lock.' })).toBeVisible()
})

test('portrait responds gently to desktop pointer and scroll, and disables motion on mobile', async ({
  page,
}) => {
  await skipBoot(page)
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const portrait = page.locator('.portrait-composition')
  await portrait.scrollIntoViewIfNeeded()
  await expect(portrait).toHaveAttribute('data-motion', 'enabled')
  const box = (await portrait.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.3)
  await expect
    .poll(async () => portrait.evaluate((el) => parseFloat(el.style.getPropertyValue('--portrait-rotate-y'))))
    .toBeGreaterThan(1)
  await page.mouse.move(box.x - 40, box.y + box.height * 0.3)
  await expect
    .poll(async () =>
      portrait.evaluate((el) => Math.abs(parseFloat(el.style.getPropertyValue('--portrait-rotate-y')))),
    )
    .toBeLessThan(0.1)
  await expect
    .poll(async () => portrait.evaluate((el) => parseFloat(el.style.getPropertyValue('--portrait-scroll'))))
    .toBeGreaterThan(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(portrait).not.toHaveAttribute('data-motion', 'enabled')
  expect(await portrait.evaluate((el) => el.style.getPropertyValue('--portrait-scroll'))).toBe('')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.portrait-tilt')).toHaveCSS('transform', 'none')
  expect(await hasNoHorizontalOverflow(page)).toBe(true)
})
