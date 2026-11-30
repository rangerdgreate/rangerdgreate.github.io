// Pre-renders every route into dist/ after the client and SSR builds, and injects the
// Content-Security-Policy with a SHA-256 hash for each inline script in the template.
// Run by `npm run build`; never edit dist/ by hand.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = resolve(root, 'dist')
const ssrEntry = resolve(root, 'dist-ssr/entry-server.js')

const builtTemplate = readFileSync(resolve(dist, 'index.html'), 'utf8')

// Inline the stylesheet: on a slow phone network the separate CSS request is a full extra round
// trip before anything can paint. The <style> block is allowed by its SHA-256 in style-src.
const stylesheetTag = builtTemplate.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/)
if (!stylesheetTag) throw new Error('No stylesheet link found in dist/index.html')
const css = readFileSync(resolve(dist, `.${stylesheetTag[1]}`), 'utf8')
if (css.includes('</style')) throw new Error('Stylesheet cannot be inlined safely')
const styleHash = `'sha256-${createHash('sha256').update(css, 'utf8').digest('base64')}'`
const template = builtTemplate.replace(stylesheetTag[0], () => `<style>${css}</style>`)
const { render, prerenderPaths } = await import(pathToFileURL(ssrEntry).href)

const inlineScripts = [...template.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1])
const scriptHashes = inlineScripts.map(
  (source) => `'sha256-${createHash('sha256').update(source, 'utf8').digest('base64')}'`,
)

// frame-ancestors, report-uri and sandbox are ignored in a <meta> CSP, so they are not listed.
const csp = [
  "default-src 'self'",
  `script-src 'self' ${scriptHashes.join(' ')}`.trim(),
  `style-src 'self' ${styleHash}`,
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

const escapeAttribute = (value) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escapeText = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;')

const outputFile = (path) => {
  if (path === '/') return resolve(dist, 'index.html')
  if (path.endsWith('.html')) return resolve(dist, `.${path}`)
  return resolve(dist, `.${path}`, 'index.html')
}

for (const path of prerenderPaths) {
  const { html, title, description, canonical } = render(path)
  if (/\sstyle="/.test(html)) throw new Error(`Inline style attribute in ${path}: blocked by style-src 'self'`)
  const page = template
    .replace('<!--app-csp-->', `<meta http-equiv="Content-Security-Policy" content="${csp}" />`)
    .replace('<!--app-html-->', html)
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeText(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${escapeAttribute(description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${canonical}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${canonical}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escapeAttribute(title)}$2`)
  const file = outputFile(path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, page)
  console.log(`prerendered ${path} → ${file.slice(root.length)}`)
}

rmSync(resolve(root, 'dist-ssr'), { recursive: true, force: true })
console.log(`CSP: ${csp}`)
