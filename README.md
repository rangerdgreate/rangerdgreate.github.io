# Ranger Wagayen · Portfolio

The personal portfolio of **Ranger Aganon F. Wagayen**, a 4th-year BS Information Technology student majoring in Computer Security at PHINMA Araullo University. The design is "gothic chrome × security": a dark, chrome-lettered page built around a padlock that the visitor unlocks by scrolling. It has an x-ray mode, a hidden terminal and one capture-the-flag easter egg.

Live at **https://rangerdgreate.github.io/**, deployed from `main` by GitHub Actions.

Stack: React 19, TypeScript, Vite. Every route is pre-rendered to static HTML, then hydrated. The 3D scene uses three.js through React Three Fiber, and scroll motion uses GSAP ScrollTrigger with Lenis. Tests use Playwright and axe-core.

## Run it

Node.js 22.12 or newer (`.nvmrc` pins 22).

```sh
npm ci
npm run dev          # http://127.0.0.1:5173/
```

The production build, which is what the tests run against:

```sh
npm run build        # typecheck, client build, SSR build, pre-render with CSP
npm run preview      # http://127.0.0.1:4173/
```

No environment variables, accounts, backend or database are needed.

## What's on the page

Sections, top to bottom: **Intro** (particle portrait), **Lock** (the 3D padlock that unlocks on scroll), **About**, **Work** (six projects, each with a case study), **Demos** (before/after scan and "hack this" input), **Experience**, **Tools**, **Proof** (certificates), **Contact**, then a printable **Resume summary**.

| Feature | How to reach it | Where it lives |
| --- | --- | --- |
| Boot sequence | First visit to `/` per session, motion allowed. Skippable with any key or click. | `src/boot/` |
| 3D scene | Loads after first paint. Skipped under reduced motion or without WebGL; when paused it only redraws on scroll. | `src/scene/` |
| Scroll motion | Camera flight, scan beams, drawn timeline. Off under reduced motion. | `src/motion/` |
| X-ray mode | Hold <kbd>Space</kbd>, or use the x-ray pill (a floating button on phones) | `src/features/xray.ts` |
| Terminal | Press <kbd>`</kbd> or <kbd>~</kbd>, then type `help` | `src/features/terminal/` |
| Flag | Hidden in an HTML comment and a console message. `flag <value>` in the terminal starts red team mode. | `src/features/easterEgg.ts`, `redTeam.ts` |
| Pause animations | Pause button in the header. Stops the boot, CSS loops and the 3D animation; the choice is remembered. | `src/features/motionPause.ts` |
| Theme | Dark (red team) and light (blue team). Follows the system until changed. | `src/features/theme.ts` |
| Case studies | Click a project card (opens a modal); each also has its own page at `/work/<id>/` | `src/components/CaseStudy*.tsx`, `src/pages/` |

## Fill in the placeholders

Anything in **[square brackets]** is a placeholder. It renders on the page as a visible bracketed label so it can't be mistaken for real content. Nothing on the site is made up: no invented stats, quotes or dates. `npm run check:content` lists the placeholders that are still open.

| Placeholder | File |
| --- | --- |
| [LinkedIn URL] | `src/data/profile.ts` (`linkedin`). Use a `https://www.linkedin.com/in/...` URL; the contact chip becomes a link automatically. |
| [YEAR] (×2) | `src/data/profile.ts` |
| [next learning topic] | `src/data/profile.ts` |
| [What I learned — your words] | `src/data/projects.ts`: one constant, used by every project. Give each project its own text. |
| [CyberScan build time], [X weeks] | `src/data/projects.ts`, `src/sections/Work.tsx` |
| WebSentry: [Your role on WebSentry], [WebSentry features — add when ready], [The problem WebSentry solves — your words], [How WebSentry itself is secured — your words] | `src/data/projects.ts` |
| WebGuard: [How the honeypot was deployed and isolated — your words] | `src/data/projects.ts` |
| RAVEN: [Your role on RAVEN], [RAVEN features — add when ready], [Context note — who RAVEN was built for and what can be shown publicly], [The problem RAVEN solves — your words], [How RAVEN handles data and access — your words] | `src/data/projects.ts` |
| Stellar: [Security takeaways from the workshop — your words] | `src/data/projects.ts` |
| [project screenshot] | `src/components/CaseStudy.tsx`. Add sanitized screenshots only: no tokens, customer data or private source. |

## Replace the stand-ins

**Signature.** The contact section draws a stand-in scribble (`SIGNATURE_PATH` in `src/sections/Contact.tsx`). To use your real signature, sign on white paper, photograph it, trace it to a single SVG path (Inkscape: Path → Trace Bitmap, then simplify), and paste the `d` value into `SIGNATURE_PATH`. Keep the `viewBox` at `0 0 260 96`, or update it to match.

**Padlock model.** The padlock is built in code (`src/scene/padlock/ProceduralPadlock.tsx`). `Padlock.tsx` is the place to swap in a modelled one: add a model id and a component that loads your `.glb` and accepts the same props (`PadlockModelProps` in `types.ts`). Keep the file small (under about 300 KB, Draco-compressed). Then re-run `node scripts/capture-poster.mjs` so the no-WebGL poster matches.

**Resume PDF.** Put the approved resume at exactly `public/resume/Ranger_Aganon_F_Wagayen_Resume.pdf` and rebuild. The build checks that the file exists and starts with a PDF signature; only then do the download buttons appear. Until then the page offers the printable resume summary.

**Portrait.** The source photo is `public/assets/ranger-portrait.png`, kept unchanged. After replacing it with another approved photo, regenerate everything made from it:

```sh
node scripts/optimize-portrait.mjs      # About section WebP copies (640, 1122)
node scripts/make-intro-image.mjs       # intro duotone base (480×600, the page's LCP image)
node scripts/make-portrait-points.mjs   # particle data for the 3D portrait
```

**Certificates.** Put the unmodified official badge images in `public/assets/certificates/` and point the matching entry in `src/data/credentials.ts` at them. Keep titles, dates and verification URLs exactly as issued.

**CyberScan live demo.** Once the demo is hosted somewhere public, run `npm run connect:cyberscan -- https://your-demo-host/`. It checks the host's health endpoint and demo mode, then writes `src/data/liveDemos.ts`.

**Social preview.** `public/assets/social-preview.png` (1200 × 630, the image shown when the link is shared) and its source `social-preview.svg` still show the previous design. Replace both with new artwork at the same size. No script regenerates the PNG any more.

## Project layout

```text
index.html                 head script (theme, boot, pause flags before first paint), font preloads
src/
  entry-client.tsx         hydrates after first paint
  entry-server.tsx         renders each route for pre-rendering
  pages/                   home, case-study and 404 pages
  sections/                one component + stylesheet per page section
  components/              header, footer, cards, case-study modal, decrypting headings, toggles
  boot/                    boot sequence, sounds (off by default), load tracking
  scene/                   3D stage: padlock, chains, network globe, particle portrait, bloom
  motion/                  GSAP + Lenis scroll motion, loaded on idle
  features/                theme, x-ray, pause, terminal, red team mode, flag, input attack detection
  data/                    profile, projects, credentials, live demos: the content lives here
  design/                  tokens, base styles, fonts
scripts/
  prerender.mjs            writes every route to dist/, inlines CSS, adds the CSP with hashes
  check-content.mjs        content and security guards (see below)
  check-links.mjs          optional: checks external links over the network
  capture.mjs              desktop/mobile screenshots into artifacts/
  capture-poster.mjs       posters of the 3D lock for no-WebGL / reduced-motion / no-JS visitors
  contrast.mjs             WCAG contrast of every text/background token pair, both themes
  make-*.mjs, optimize-portrait.mjs   image and particle-data generators (outputs are committed)
  vendor-fonts.mjs         refreshes the self-hosted fonts and their licenses
tests/                     Playwright specs; tests/unit/ for pure functions
.github/workflows/deploy.yml
```

`dist/`, `node_modules/` and `artifacts/` are generated and ignored by Git.

## Checks

These are the same checks CI runs, plus the browser tests:

```sh
npm run typecheck
npm run build
npm run check:content
npm test             # needs `npm run preview` running in another terminal
```

`check:content` verifies sections and anchors, safe external links, that no private repository is linked, the resume guard, credentials, that every built page has a CSP and no inline styles, `security.txt`, and common secret patterns. It also prints the open placeholders.

`npm test` runs 112 tests in installed Microsoft Edge. To use Playwright's Chromium instead, run `npx playwright install chromium` and set `PLAYWRIGHT_CHANNEL=chromium`. The tests cover:

- **Content.** Content, navigation, case-study pages and the modal.
- **Interactive features.** Theme, boot (including skip and replay), x-ray, terminal and flag, pause, demos.
- **Accessibility.** axe WCAG 2.1 AA scans on desktop, mobile and the open modal; keyboard use; focus restoration; reduced motion.
- **Fallbacks.** No JavaScript, no WebGL, WebGL context loss, 3D bundle budget.
- **Security.** CSP with no violations on any route; no request to another origin, even with the 3D scene loaded.
- **Layout.** No horizontal overflow from 320 to 1440 px.

One test, the CyberScan live demo, only runs when `CYBERSCAN_DEMO_TEST_URL` is set.

`npm run contrast` prints contrast ratios for both themes. `npm audit` reported 0 vulnerabilities on 30 November 2026.

## Performance and fallbacks

- The page is complete as static HTML. JavaScript adds the boot, motion and 3D on top.
- Budgets: 3D code ≤ 250 KB gzipped (currently about 214 KB), checked by a test. Motion code is about 52 KB and loads when the browser is idle.
- The 3D scene builds in stages: the portrait and background first, and the padlock, chains and bloom on first scroll (or after 12 s). Quality steps down automatically when the frame rate drops.
- Fallbacks: **reduced motion** gives static posters and no boot or scroll animation. **No WebGL**, or a failed renderer, gives the poster. **WebGL context lost** gives the poster. **No JavaScript** keeps all content, including the About portrait. **Paused** skips the boot, freezes CSS loops and redraws the 3D scene only on scroll.

Lighthouse mobile (simulated throttling, median of 5 runs, 30 November 2026):

| | Performance | LCP | TBT | CLS | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- |
| This version, Edge with GPU | 96 | 2.4 s | 11 ms | 0.008 | 100 | 100 | 100 |
| This version, headless Edge | 80 | 2.5 s | 596 ms | 0.006 | 100 | 100 | 100 |

Headless browsers raster the page on a software GPU, and on a first visit that adds a one-off stall of about 0.5 s. It doesn't happen in a normal browser window. PageSpeed Insights also runs headless, so it may show the lower figure.

## Security

- Content-Security-Policy on every page: `default-src 'self'`; scripts and the inlined stylesheet are allowed only by SHA-256 hash; `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`. No inline `style=""` attributes (styles are set through the CSSOM).
- `<meta name="referrer" content="no-referrer">` on every page. External links use `rel="noopener noreferrer"`.
- No third-party requests: fonts are self-hosted, and there's no analytics or CDN.
- `/.well-known/security.txt` expires on 29 November 2027. Renew the `Expires` date before then.
- GitHub Pages can't set response headers, so the CSP is a `<meta>` tag. That's why `frame-ancestors` isn't included: browsers ignore it in a meta tag.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`: `npm ci`, then `check:content`, then `build`, then it uploads `dist/` to GitHub Pages. Repository Settings → Pages → Source must be **GitHub Actions**. Vite's `base` is `/` because this is a user site.

Rollback: the tag `v1-before-redesign` marks the last version before this redesign. To roll back, revert the merge commit on `main`; don't force-push.

## Content boundaries

CyberScan is a solo AI-assisted project for authorized assessments, and its findings need validation. Shopora is a solo demonstration with simulated payments. WebGuard is a group capstone, an OpenCanary honeypot deployment, where Ranger was Project Manager. Stellar / Soroban was a guided seminar activity. Private project repositories aren't linked or included. No employment history, GPA, graduation date, phone number or security accomplishment has been invented.
