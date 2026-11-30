import { expect, test } from '@playwright/test'

const ROUTES = ['/', '/work/cyberscan/', '/work/shopora/', '/404.html']

const directives = (policy: string) =>
  Object.fromEntries(
    policy
      .split(';')
      .map((part) => part.trim().split(/\s+/))
      .filter((tokens) => tokens[0])
      .map(([name, ...values]) => [name, values]),
  )

test('every pre-rendered route ships a strict CSP and a no-referrer policy', async ({ request }) => {
  for (const route of ROUTES) {
    const html = await (await request.get(route)).text()
    const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1]
    expect(policy, `CSP meta on ${route}`).toBeTruthy()
    const csp = directives(policy!)
    expect(csp['script-src']).toContain("'self'")
    expect(csp['script-src']).not.toContain("'unsafe-inline'")
    expect(csp['script-src']).not.toContain("'unsafe-eval'")
    expect(csp['style-src']).not.toContain("'unsafe-inline'")
    expect(csp['object-src']).toEqual(["'none'"])
    expect(csp['base-uri']).toEqual(["'none'"])
    expect(csp['form-action']).toEqual(["'none'"])
    expect(html).toContain('<meta name="referrer" content="no-referrer"')
    expect(html, `no inline style attributes on ${route}`).not.toMatch(/\sstyle="/)
  }
})

test('pages load without a single CSP violation', async ({ page }) => {
  await page.addInitScript(() => {
    const store = ((window as unknown as { __cspViolations: string[] }).__cspViolations = [])
    document.addEventListener('securitypolicyviolation', (event) =>
      store.push(`${event.violatedDirective} ${event.blockedURI}`),
    )
  })
  for (const route of ROUTES) {
    await page.goto(route)
    await page.waitForLoadState('networkidle')
    expect(
      await page.evaluate(() => (window as unknown as { __cspViolations: string[] }).__cspViolations),
      route,
    ).toEqual([])
  }
})

test('security.txt is published', async ({ request }) => {
  const response = await request.get('/.well-known/security.txt')
  expect(response.status()).toBe(200)
  const body = await response.text()
  expect(body).toContain('Contact: mailto:wagayenranger@gmail.com')
  expect(body).toMatch(/Expires: \d{4}-\d{2}-\d{2}T/)
  expect(body).toContain('Canonical: https://rangerdgreate.github.io/.well-known/security.txt')
})
