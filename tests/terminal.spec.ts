import { expect, test } from '@playwright/test'
import { skipBoot } from './helpers'

const FLAG = 'flag{n0th1ng_g3ts_1n}'

test.beforeEach(async ({ page }) => {
  await skipBoot(page)
  await page.goto('/')
})

const openTerminal = async (page: import('@playwright/test').Page) => {
  await page.keyboard.press('Shift+Backquote')
  const terminal = page.getByRole('dialog', { name: 'Terminal' })
  await expect(terminal).toBeVisible()
  return terminal
}

const run = async (page: import('@playwright/test').Page, command: string) => {
  await page.keyboard.type(command)
  await page.keyboard.press('Enter')
}

test('~ opens the terminal with focus in the command line, and Escape closes it', async ({ page }) => {
  await page.locator('#intro h1').click()
  const terminal = await openTerminal(page)
  await expect(terminal.getByRole('textbox', { name: 'Command' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(terminal).toBeHidden()
})

test('Escape returns focus to where it was', async ({ page }) => {
  const toggle = page.getByRole('button', { name: /switch to blue team/ })
  await toggle.focus()
  await openTerminal(page)
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
})

test('~ typed into a text field does not open the terminal', async ({ page }) => {
  await page.goto('/#demos')
  const input = page.getByRole('textbox', { name: 'username' })
  await input.click()
  await page.keyboard.press('Shift+Backquote')
  await expect(input).toHaveValue('~')
  await expect(page.getByRole('dialog', { name: 'Terminal' })).toHaveCount(0)
})

test('help, whoami, ls projects and contact print what they should', async ({ page }) => {
  const terminal = await openTerminal(page)
  const log = terminal.getByRole('log')
  await run(page, 'help')
  for (const command of ['whoami', 'ls projects', 'open <project>', 'contact', 'theme', 'boot', 'flag <value>', 'clear'])
    await expect(log).toContainText(command)
  await run(page, 'whoami')
  await expect(log).toContainText('Ranger Aganon F. Wagayen')
  await run(page, 'ls projects')
  for (const name of ['cyberscan', 'websentry', 'shopora', 'webguard', 'raven', 'stellar']) await expect(log).toContainText(name)
  await run(page, 'contact')
  await expect(log).toContainText('wagayenranger@gmail.com')
  await run(page, 'nope')
  await expect(log).toContainText('command not found: nope')
  await run(page, 'clear')
  await expect(log).not.toContainText('wagayenranger@gmail.com')
})

test('open <project> opens its case study', async ({ page }) => {
  await openTerminal(page)
  await run(page, 'open shopora')
  await expect(page.getByRole('dialog', { name: 'Terminal' })).toBeHidden()
  await expect(page.getByRole('dialog').getByRole('heading', { level: 2 })).toContainText('Shopora')
  await expect(page).toHaveURL(/\/work\/shopora\/$/)
})

test('theme flips the theme', async ({ page }) => {
  await openTerminal(page)
  await run(page, 'theme')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('boot replays the boot sequence', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openTerminal(page)
  await run(page, 'boot')
  await expect(page.locator('.boot')).toBeVisible()
})

test('a wrong flag is rejected and the right one starts red team mode for about five seconds', async ({ page }) => {
  const terminal = await openTerminal(page)
  await run(page, 'flag{guess}')
  await run(page, 'flag flag{guess}')
  await expect(terminal.getByRole('log')).toContainText('flag rejected')
  await run(page, `flag ${FLAG}`)
  await expect(terminal.getByRole('log')).toContainText('red team mode')
  await expect(page.locator('html')).toHaveAttribute('data-redteam', 'on')
  await expect(page.locator('html')).not.toHaveAttribute('data-redteam', /.*/, { timeout: 8000 })
})

test('the flag hides in an HTML comment and a console message', async ({ page, request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain(`<!-- ${FLAG} -->`)
  const messages: string[] = []
  page.on('console', (message) => messages.push(message.text()))
  await page.reload()
  await expect.poll(() => messages.join('\n')).toContain(FLAG)
})
