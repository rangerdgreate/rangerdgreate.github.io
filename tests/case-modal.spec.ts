import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { projects } from '../src/data/projects'

test('case studies open in place, close with Escape and restore focus', async ({ page }) => {
  await page.goto('/#work')
  for (const project of projects) {
    const opener = page.getByRole('link', { name: `Case study: ${project.name}`, exact: true })
    await opener.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`/work/${project.id}/$`))
    await expect(dialog.getByRole('heading', { level: 2 })).toContainText(project.name)
    await expect(dialog.getByRole('button', { name: 'Close case study' })).toBeFocused()
    await expect(dialog).toContainText(project.summary)
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(opener).toBeFocused()
    await expect(page).toHaveURL(/\/#work$/)
  }
})

test('browser Back closes the case study and Forward reopens it', async ({ page }) => {
  await page.goto('/#work')
  await page.getByRole('link', { name: 'Case study: Shopora', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page).toHaveURL(/\/#work$/)
  await page.goForward()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('dialog')).toContainText('Electronic payments are simulated')
})

test('the close button and the Back to work link both close the case study', async ({ page }) => {
  await page.goto('/#work')
  const opener = page.getByRole('link', { name: 'Case study: WebGuard', exact: true })
  await opener.click()
  await page.getByRole('button', { name: 'Close case study' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(opener).toBeFocused()
  await opener.click()
  await page.getByRole('dialog').getByRole('link', { name: 'Back to work' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page).toHaveURL(/\/#work$/)
})

test('next case study swaps the content inside the open modal', async ({ page }) => {
  await page.goto('/#work')
  await page.getByRole('link', { name: 'Case study: CyberScan', exact: true }).click()
  await page.getByRole('dialog').getByRole('link', { name: /Next case study: WebSentry/ }).click()
  await expect(page.getByRole('dialog').getByRole('heading', { level: 2 })).toContainText('WebSentry')
  await expect(page).toHaveURL(/\/work\/websentry\/$/)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page).toHaveURL(/\/#work$/)
})

test('project links in the lock section open the same case study', async ({ page }) => {
  await page.goto('/#lock')
  await page.locator('.lock__list').getByRole('link', { name: 'WebSentry' }).click()
  await expect(page.getByRole('dialog').getByRole('heading', { level: 2 })).toContainText('WebSentry')
})

test('the page passes axe with a case study open', async ({ page }) => {
  await page.goto('/#work')
  await page.getByRole('link', { name: 'Case study: CyberScan', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual([])
})

test('a dialog the browser closes natively leaves the page in a clean state', async ({ page }) => {
  await page.goto('/#work')
  const opener = page.getByRole('link', { name: 'Case study: Shopora', exact: true })
  await opener.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.evaluate(() => document.querySelector('dialog')!.close())
  await expect(page).toHaveURL(/\/#work$/)
  await expect(page.locator('html')).not.toHaveClass(/modal-open/)
  await expect(opener).toBeFocused()
  await opener.click()
  await expect(page.getByRole('dialog')).toBeVisible()
})
