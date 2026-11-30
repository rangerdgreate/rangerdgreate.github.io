import { expect, test } from '@playwright/test'
import { detectAttack } from '../../src/features/hackDetect'

const blocked = (input: string) => {
  const verdict = detectAttack(input)
  return verdict.blocked ? verdict.reason : null
}

test('blocks the classic SQL tautology', () => {
  expect(blocked("' OR 1=1--")).toBe('SQL tautology')
  expect(blocked("admin' or 'a'='a")).toBe('SQL tautology')
})

test('blocks SQL comments and statement breaks', () => {
  expect(blocked("admin'; DROP TABLE users;")).toBe('SQL comment or statement break')
  expect(blocked("admin'--")).toBe('SQL comment or statement break')
  expect(blocked("admin' /* bypass */")).toBe('SQL comment or statement break')
})

test('blocks UNION SELECT', () => {
  expect(blocked('1 UNION SELECT password FROM users')).toBe('UNION SELECT injection')
  expect(blocked('1 union all select null')).toBe('UNION SELECT injection')
})

test('blocks script tags, inline event handlers and javascript: URLs', () => {
  expect(blocked('<script>alert(1)</script>')).toBe('<script> tag')
  expect(blocked('<SCRIPT src=//evil.example>')).toBe('<script> tag')
  expect(blocked('<img src=x onerror=alert(1)>')).toBe('inline event handler (on…=)')
  expect(blocked('" onfocus=alert(1) autofocus="')).toBe('inline event handler (on…=)')
  expect(blocked('javascript:alert(1)')).toBe('javascript: URL')
  expect(blocked('JaVaScRiPt :alert(1)')).toBe('javascript: URL')
})

test('sees through URL encoding', () => {
  expect(blocked('%27%20OR%201%3D1--')).toBe('SQL tautology')
  expect(blocked('%3Cscript%3Ealert(1)%3C/script%3E')).toBe('<script> tag')
})

test('accepts ordinary input, including apostrophes and dashes', () => {
  for (const input of ["O'Brien", 'Ranger Wagayen', 'user@example.com', 'rock-n-roll', 'C# developer', 'onion = good', '', '100%'])
    expect(detectAttack(input), input).toEqual({ blocked: false })
})
