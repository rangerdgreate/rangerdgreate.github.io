import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = (path) => readFileSync(resolve(root, path), 'utf8')
const walk = (directory) =>
  readdirSync(resolve(root, directory), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(`${directory}/${entry.name}`) : [`${directory}/${entry.name}`],
  )

const files = walk('src').filter((file) => /\.(tsx?|css)$/.test(file))
const source = files.map(read).join('\n')

// Sections and in-page anchors
const ids = new Set([...source.matchAll(/\bid="([a-z][\w-]*)"/g)].map((match) => match[1]))
for (const anchor of source.matchAll(/href=['"]\/?#([a-z][\w-]*)['"]/g))
  assert(ids.has(anchor[1]), `Missing anchor: #${anchor[1]}`)
for (const id of ['intro', 'lock', 'about', 'work', 'demos', 'experience', 'tools', 'proof', 'contact', 'resume'])
  assert(ids.has(id), `Missing section: ${id}`)

// External links and private material
for (const file of files)
  for (const tag of read(file).matchAll(/<a\b[^>]*target="_blank"[^>]*>/g))
    assert(tag[0].includes('rel="noopener noreferrer"'), `Unsafe external link in ${file}`)
assert(
  !/https:\/\/github\.com\/rangerdgreate\/(?:cyberscan|it-business-solutions|WebGuard-Capstone)/i.test(source),
  'Private repositories must not be linked',
)
assert(!/href="#"/.test(source), 'Placeholder link')
assert(!/linkedin\.com\/(?!in\/)/.test(source), 'LinkedIn links must point to a profile (linkedin.com/in/...)')

// Resume: downloads only appear once a real PDF exists
for (const file of ['src/components/ResumeButton.tsx', 'src/sections/ResumeSummary.tsx'])
  assert(read(file).includes('__RESUME_AVAILABLE__'), `${file} must guard on __RESUME_AVAILABLE__`)
const resume = resolve(root, 'public/resume/Ranger_Aganon_F_Wagayen_Resume.pdf')
if (existsSync(resume)) assert(readFileSync(resume).subarray(0, 5).toString() === '%PDF-', 'Resume must be a PDF')

// Credentials
const credentials = read('src/data/credentials.ts')
assert.equal(
  [...credentials.matchAll(/https:\/\/catalog-education\.oracle\.com\/ords\/certview\/sharebadge_m\?id=[A-F0-9]{64}/g)]
    .length,
  3,
  'Expected three official credential URLs',
)

// Deployment + security files
assert(read('vite.config.ts').includes("base: '/'"), 'Expected root base path')
assert(read('.github/workflows/deploy.yml').includes('path: dist'), 'Deploy the compiled dist artifact')
assert(read('index.html').includes('<!--app-csp-->'), 'index.html must keep the CSP marker')
assert(/^Contact: mailto:/m.test(read('public/.well-known/security.txt')), 'security.txt needs a Contact line')
const expires = read('public/.well-known/security.txt').match(/^Expires: (.+)$/m)?.[1]
assert(expires && new Date(expires) > new Date(), 'security.txt has expired; set a new Expires date')
for (const file of files)
  assert(
    !/(?:-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|mongodb(?:\+srv)?:\/\/[^\s]+:[^\s]+@)/.test(
      read(file),
    ),
    `Potential secret in ${file}`,
  )
assert(existsSync(resolve(root, 'public/assets/social-preview.png')), 'Missing social preview asset')

// Built output (only when dist/ exists, e.g. after `npm run build`)
if (existsSync(resolve(root, 'dist/index.html'))) {
  const pages = walk('dist').filter((file) => file.endsWith('.html'))
  for (const page of pages) {
    const html = read(page)
    assert(!/\sstyle="/.test(html), `${page} has an inline style attribute (blocked by the CSP)`)
    assert(html.includes('http-equiv="Content-Security-Policy"'), `${page} is missing its CSP`)
  }
  console.log(`Built output: ${pages.length} pre-rendered pages, each with a CSP and no inline styles.`)
}

const dataSource = walk('src/data').map(read).join('\n')
const placeholders = [
  ...new Set([
    ...[...dataSource.matchAll(/\[([A-Za-z][^\]\n'"]{1,80})\]/g)].map((match) => match[1]),
    ...[...source.matchAll(/<Placeholder>([^<]+)<\/Placeholder>/g)].map((match) => match[1]),
    ...[...source.matchAll(/text="\[([^\]]+)\]"/g)].map((match) => match[1]),
  ]),
].filter((text) => !/^[A-Z]+_[A-Z_]+$/.test(text) && text !== 'square brackets')
console.log(
  `Content checks passed: ${files.length} source files; sections, anchors, external links, private repositories, credentials, resume guard, deployment, security.txt and common secret patterns.`,
)
console.log(`Resume PDF: ${existsSync(resume) ? 'present' : 'not supplied; print summary fallback enabled'}.`)
console.log(`Placeholders still to fill (${placeholders.length}):\n  - ${placeholders.join('\n  - ')}`)
