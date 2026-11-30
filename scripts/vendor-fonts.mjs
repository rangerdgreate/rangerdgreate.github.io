// Downloads the Latin subsets of the site's fonts from Google Fonts once, so the
// published site never requests a third-party font server. Run manually:
//   node scripts/vendor-fonts.mjs
import { mkdirSync, writeFileSync } from 'node:fs'

const fonts = [
  { family: 'Cinzel', query: 'Cinzel:wght@400..900', directory: 'cinzel', filename: 'cinzel-latin.woff2' },
  { family: 'Inter', query: 'Inter:wght@400..700', directory: 'inter', filename: 'inter-latin.woff2' },
  {
    family: 'JetBrains Mono',
    query: 'JetBrains+Mono:wght@400..700',
    directory: 'jetbrainsmono',
    filename: 'jetbrains-mono-latin.woff2',
  },
]
const browserAgent =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'

mkdirSync('public/assets/fonts', { recursive: true })
mkdirSync('src/design', { recursive: true })
const css = []
for (const font of fonts) {
  const response = await fetch(`https://fonts.googleapis.com/css2?family=${font.query}&display=swap`, {
    headers: { 'User-Agent': browserAgent },
  })
  if (!response.ok) throw new Error(`Font CSS for ${font.family}: ${response.status}`)
  const stylesheet = await response.text()
  const latin = stylesheet.match(/\/\* latin \*\/\s*(@font-face\s*\{[^}]+\})/)?.[1]
  if (!latin) throw new Error(`Missing Latin subset for ${font.family}`)
  const url = latin.match(/url\(([^)]+)\)/)?.[1]
  if (!url) throw new Error(`Missing font URL for ${font.family}`)
  const data = await fetch(url)
  if (!data.ok) throw new Error(`Font download for ${font.family}: ${data.status}`)
  writeFileSync(`public/assets/fonts/${font.filename}`, Buffer.from(await data.arrayBuffer()))
  const weight = latin.match(/font-weight:\s*([^;]+)/)?.[1] ?? '400'
  const range = latin.match(/unicode-range:\s*([^;]+)/)?.[1]
  css.push(
    `@font-face {\n  font-family: '${font.family}';\n  font-style: normal;\n  font-weight: ${weight};\n  font-display: swap;\n  src: url('/assets/fonts/${font.filename}') format('woff2');${range ? `\n  unicode-range: ${range};` : ''}\n}`,
  )
  const license = await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/${font.directory}/OFL.txt`)
  if (!license.ok) throw new Error(`License download for ${font.family}: ${license.status}`)
  writeFileSync(`public/assets/fonts/${font.directory}-OFL.txt`, await license.text())
  console.log(`Vendored ${font.family} (${weight})`)
}
writeFileSync('src/design/fonts.css', `${css.join('\n')}\n`)
