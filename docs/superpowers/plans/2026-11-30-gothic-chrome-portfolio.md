# Gothic Chrome Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the fantasy-shrine portfolio with the "Gothic chrome × security" site from the brief: pre-rendered, hardened, accessible, with a real-loading boot, a shared WebGL scene and the interactive features.

**Architecture:** Vite client build + SSR build. `scripts/prerender.mjs` writes every route's HTML, and the client hydrates. The content bundle is complete on its own. `motion` (gsap/ScrollTrigger/lenis) and `scene` (three/R3F/postprocessing) are dynamic imports after first paint, and are skipped entirely under reduced motion / no WebGL.

**Tech Stack:** React 19.3 · TypeScript 5.9 · Vite 6 · three 0.187 · @react-three/fiber 9.8 · @react-three/drei 10.7 (selective) · postprocessing 6.39 · gsap 3.15 (ScrollTrigger) · lenis 1.3 · simple-icons 16 · Playwright + @axe-core/playwright (Edge).

**Spec:** `docs/superpowers/specs/2026-11-30-gothic-chrome-portfolio-design.md` (decisions) + `docs/superpowers/specs/2026-11-30-gothic-chrome-brief.md` (verbatim brief: copy, timings, colours). Executors read both.

## Global Constraints

- Never invent stats, numbers, quotes, dates, features or roles. Unknowns render through `<Placeholder>` as visible `[BRACKETS]`.
- Placeholders from the brief: `[YEAR]`, `[CyberScan build time]` (shown as `build time [X weeks]`), `[LinkedIn URL]`, `[next learning topic]`, `[project screenshot]`, plus `[What I learned — your words]` (design [call]).
- Colours (dark): bg `#04060B`, glow `#0E1A3A`, text `#DCE6F7`, muted `#8EA0BF`, body `#B4C3DC`, lines `#22314F`, blue `#5B8CFF`, red `#FF4D5E`, teal `#3FE0D0`. Light: bg `#F3F1EC`, ink `#11141A`. Chrome gradient: white → light silver → dark steel → silver (vertical).
- Fonts: Cinzel (display/labels), Inter (body), JetBrains Mono (labels/terminal/HUD), self-hosted latin woff2 + OFL files.
- Motion tokens: 150 / 300 / 600 / 1200 ms; `expo.out` entrances; `power2.inOut` camera. DOM animates transform + opacity only.
- No `style="…"` attribute in any pre-rendered HTML (strict `style-src 'self'`). Runtime styles go via CSSOM only.
- Every `target="_blank"` link has `rel="noopener noreferrer"`. No third-party requests at runtime.
- Exactly one `<h1>` per route. Every 3D/decorative SVG is `aria-hidden`, with a text equivalent nearby.
- Storage keys: `rw.theme` (localStorage), `rw.boot.seen`, `rw.sound` (sessionStorage), all accessed inside try/catch.
- Scene chunk ≤ 250 KB gzipped (measured from `dist/assets` after each phase that touches it).
- Branch `redesign/gothic-chrome`, one commit per phase minimum, never push.

## Review Focus

1. **Storage blocked (Safari private mode, disabled cookies):** theme, boot-seen and sound reads/writes throw. The page must still render, boot at most once per page load, and the toggle still flips theme for the session. → test in Task 1.6 (`theme toggle works when localStorage throws`).
2. **Space/`~` pressed while typing in the hack-this input or terminal:** must type the character, not toggle X-ray or reopen the terminal. → tests in Task 6.1 and 6.2.
3. **Direct visit / reload on `/work/<id>/` and unknown URLs:** must render the case study (or the 404 page) from static HTML on GitHub Pages, with JS and without. → tests in Task 1.5 (`case study page renders without JS`, `unknown route serves 404 page`).
4. **No WebGL / WebGL context lost:** the lock section shows the poster and the page keeps working with no console errors. → test in Task 3.4 (`falls back to poster when WebGL is unavailable`).
5. **Boot interrupted by an early keypress before JS hydrates, or a slow 3D chunk (>8 s):** the boot must never leave a black screen. → tests in Task 2.2 (`pending boot layer fades by itself if JS never runs`, `boot proceeds when scene load stalls`).

---

## Phase 1 — Tokens, fonts, skeleton with all content, theme, pre-rendering

### Task 1.1: Branch, dependencies, fonts, design tokens

**Files:**
- Modify: `package.json`, `scripts/vendor-fonts.mjs`, `index.html`
- Create: `src/design/fonts.css` (generated), `src/design/tokens.css`, `src/design/base.css`, `public/assets/fonts/{cinzel,inter,jetbrains-mono}-latin.woff2` + OFL files
- Delete: `public/assets/fonts/{dm-sans,manrope,ibm-plex-mono}*`, `src/styles/*`

- [ ] Create branch: `git switch -c redesign/gothic-chrome`
- [ ] `npm i three@0.187 @react-three/fiber@9.8 @react-three/drei@10.7 postprocessing@6.39 gsap@3.15 lenis@1.3 simple-icons@16` and `npm i -D @types/three@0.187`
- [ ] Point `vendor-fonts.mjs` at `Cinzel:wght@400..900`, `Inter:wght@400..700`, `JetBrains+Mono:wght@400..700`, output to `src/design/fonts.css`. Run it.
- [ ] `tokens.css`: custom properties for both themes under `:root,[data-theme=dark]` and `[data-theme=light]`: `--bg --glow --text --muted --body --line --blue --red --teal --chrome (gradient) --focus`, motion `--d-1..4` = 150/300/600/1200ms, `--ease-out` (expo.out cubic-bezier(.16,1,.3,1)), `--ease-cam`. Light accents are computed for ≥ 4.5:1 on `#F3F1EC` (script in step below), with the values recorded as comments.
- [ ] Run a contrast check (`scripts/contrast.mjs`, prints the ratio of each text token on its bg for both themes). Expected: every text/accent-as-text pair ≥ 4.5.
- [ ] `base.css`: reset, body radial glow, `.chrome-text` (background-clip text), `.corner-frame` (four 1px brackets via pseudo-elements + one inner span), `.mono-label`, `.roman`, `.divider-grid`, `.sr-only`, `.skip-link`, `:focus-visible` ring (2px `--blue` + offset), `@media (prefers-reduced-motion: reduce)` kill-switch for transitions/animations.

### Task 1.2: Data

**Files:** Modify `src/data/projects.ts`, `src/data/profile.ts`; keep `credentials.ts`, `liveDemos.ts`.

**Interfaces — Produces:**
```ts
// projects.ts
export type ProjectId = 'cyberscan' | 'websentry' | 'shopora' | 'webguard' | 'raven' | 'stellar'
export type Project = {
  id: ProjectId; name: string; fullName: string; category: string; role: string
  summary: string; technologies: string[]; features: string[]; note: string
  visibility: 'Private' | 'Public'; repository?: string; liveUrl?: string
  tier: 'poster' | 'card' | 'lab'          // CyberScan | WebSentry/Shopora/WebGuard | RAVEN/Stellar
  tone?: 'attack'                          // WebGuard red styling
  tagline?: string                         // WebGuard: "The bait was set."
  caseStudy: { problem: string[]; built: string[]; secured: string[]; learned: string[] }
}
export const projects: Project[]          // order: cyberscan, websentry, shopora, webguard, raven, stellar
export const getProject: (id: string) => Project | undefined
// profile.ts (additions)
export const nav: readonly { id: 'about'|'work'|'experience'|'proof'|'contact'; roman: string; label: string }[]
export const aboutFacts: readonly { label: 'Studying'|'Based in'|'Right now'|'Focus'; value: string }[]
export const timeline: readonly { when: string; title: string; detail: string }[]  // `when` may contain "[YEAR]"
export const ojtDay: readonly { time: 'Morning'|'Afternoon'|'Night'; task: string }[]
export const tools: readonly { name: string; icon: 'python'|'flask'|'react'|'node'|'mongodb'|'appsscript'|'kali'|'burp' }[]
```
- [ ] Rewrite WebGuard (owner-confirmed): OpenCanary honeypot capstone, role Project Manager, group-owned private materials, keep "do not claim to have individually programmed". Add WebSentry and RAVEN using only brief facts. Unknown details become `[…]` strings rendered via `Placeholder`. `caseStudy.learned` = `['[What I learned — your words]']` for all six.
- [ ] Keep every existing honest note verbatim (CyberScan "require validation", Shopora "Electronic payments are simulated" + "frontend-only portfolio demo" + "No real accounts, payments, deliveries, email, or GPS operations", Stellar repository URL).
- [ ] `npm run typecheck` passes.

### Task 1.3: Shell components + theme

**Files:** Create `src/components/{Placeholder,SectionMarker,Decrypt,CornerFrame,Nav,ThemeToggle,ResumeButton,Footer}.tsx`, `src/features/theme.ts`.

**Interfaces — Produces:**
```ts
// features/theme.ts
export type Theme = 'dark' | 'light'
export const readTheme: () => Theme              // from <html data-theme>, default 'dark'
export const setTheme: (t: Theme) => void         // sets attribute + localStorage (try/catch) + dispatches 'rw:theme'
export const useTheme: () => [Theme, (t: Theme) => void]   // useSyncExternalStore, server snapshot 'dark'
// components
Placeholder({ children: string })                 // <span class="ph">[{children}]</span> (renders brackets itself)
SectionMarker({ roman?: string, label: string })  // "II · Work" style eyebrow, aria-hidden roman
Decrypt({ as: 'h1'|'h2'|'h3', text: string, className? }) // sr-only real text + aria-hidden visual span; scramble effect wired in Phase 6
```
- [ ] Nav: "R · W" monogram link to `#intro`, links built from `nav` (`<span aria-hidden>II</span> work` → accessible name "II work"), theme toggle, x-ray pill (inert `<button aria-pressed=false>` until Phase 6), Resume button, mobile menu (`#menu-toggle`, `aria-expanded`, Esc closes and returns focus, closes at ≥1000px), active section via IntersectionObserver with `aria-current="location"`.
- [ ] ResumeButton: if `__RESUME_AVAILABLE__` → `<a download href=profile.resumeUrl>Resume ↓</a>`, else `<button onClick=window.print>Resume ↓<span class=sr-only> (print summary)</span></button>`.
- [ ] Footer: name, GitHub, back to top, "How this site is hardened" `<details>` list (CSP meta, no inline scripts except one hashed, no trackers/third-party requests, self-hosted fonts, noopener links, form-action none, security.txt, and the GitHub Pages limitation: no custom headers, so no frame-ancestors/HSTS control).

### Task 1.4: Sections with all real content

**Files:** Create `src/sections/{Intro,Lock,About,Work,Demos,Experience,Tools,Proof,Contact,ResumeSummary}.tsx`, `src/components/{ProjectCard,PortraitFrame,ToolIcon}.tsx`, `src/hooks/usePortraitMotion.ts` (kept, retargeted), section CSS colocated as `*.css`.

- [ ] Content exactly per the brief, sections in the design doc's order and ids. Intro `<h1>` = "Ranger Wagayen" + subline verbatim. Lock = "Nothing Gets In." + the HUD text (static in Phase 1) + the visible list of the four project nodes. About = "The defender behind the lock." + the 2×2 `aboutFacts` (`<dl>`) + PortraitFrame (keeps the `.portrait-composition` motion hook: `--portrait-rotate-x/y`, `--portrait-scroll`, `data-motion="enabled"` only at ≥1000px fine pointer and no reduced motion). Work = CyberScan poster ("CyberScan." + "Solo project · Python / Flask · build time [X weeks]" + 4 stage list + live demo link) + 3 cards + "Also in the lab" (RAVEN, Stellar with "View on GitHub"). Demos = both demos' static markup + labels (behaviour in Phase 5). Experience = timeline + OJT day + "Currently learning: [next learning topic]". Tools = 8 tiles + skills checklist from `skillGroups`. Proof = 3 Oracle flags ("Verify Credential" links + dates) + `flag{stellar}` workshop card. Contact = "Let's Collaborate.", mailto + copy button, GitHub, `[LinkedIn URL]` as non-link text, signature SVG (static). ResumeSummary = `#resume`, print-only, `.resume-print-contact`.
- [ ] ProjectCard: `<article class="project-card project-{id}">`, a primary `<a href="/work/{id}/">Case study<span class=sr-only>: {name}</span></a>`, a live link "Visit Website" (`target=_blank rel="noopener noreferrer"`, sr-only "(opens in a new tab)"), and the "Private repository" badge when private.

### Task 1.5: Pre-rendering, routes, case studies, CSP scaffold

**Files:** Create `src/entry-client.tsx`, `src/entry-server.tsx`, `src/routes.ts`, `src/pages/{HomePage,CaseStudyPage,NotFoundPage}.tsx`, `src/components/CaseStudy.tsx`, `scripts/prerender.mjs`, `scripts/csp-plugin.ts` (Vite plugin), `public/.well-known/security.txt`. Modify `index.html`, `vite.config.ts`, `package.json` scripts, `public/sitemap.xml`. Delete `src/main.tsx`, `src/App.tsx` old body, old components/hooks/utils.

**Interfaces — Produces:**
```ts
// routes.ts
export type Route = { kind: 'home' } | { kind: 'case'; id: ProjectId } | { kind: 'notfound' }
export const routeFromPath: (pathname: string) => Route
export const prerenderPaths: string[]       // ['/', '/work/cyberscan/', …, '/404.html']
// entry-server.tsx
export const render: (path: string) => { html: string; title: string; description: string }
```
- [ ] `index.html`: `<!--app-head-->` + `<!--app-html-->` markers, the inline `<script>` (theme + `data-boot` decision, ≤ 600 bytes), the CSP and referrer meta (CSP injected at build by the plugin with that script's sha256), the flag HTML comment is added in Phase 6.
- [ ] Build: `"build": "npm run typecheck && vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs"`. prerender writes `dist/index.html`, `dist/work/<id>/index.html`, `dist/404.html` with per-route `<title>`, description and canonical, then deletes `dist-ssr`.
- [ ] Client: `hydrateRoot` on the matching route. Case study page = standalone article (Problem → What I built → How I secured it → What I learned) with a "← Back to work" link to `/#work`. The home page modal mode comes in Phase 4.
- [ ] Test (new `tests/nojs.spec.ts`): `home renders all section headings without JS`, `case study page renders without JS` (`/work/shopora/` contains "Electronic payments are simulated"), `unknown route serves 404 page` (requests `/404.html`, sees h1).
- [ ] Test (new `tests/csp.spec.ts`): `no CSP violations on home and a case study` (collects `securitypolicyviolation` events via `addInitScript`, expects `[]`), `CSP meta present without unsafe-inline in script-src`.

### Task 1.6: Tests to option A + content check

**Files:** Modify `tests/portfolio.spec.ts`, `tests/cyberscan.spec.ts`, `scripts/check-content.mjs`. Create `tests/theme.spec.ts`.

- [ ] Rewrite `portfolio.spec.ts`, keeping each guarantee: Shopora link (href, `_blank`, rel, "Private repository", case study shows the frontend-only + no-real-operations notes); h1 = "Ranger Wagayen"; sections `intro lock about work demos experience tools proof contact` exist; no dangling `#` anchors; 3 "Verify Credential"; no private repo URLs; resume behaviour (PDF → `a[download]`, else the print button); "View on GitHub" → stellar repo; zero page errors; all six case-study pages show their honest notes and a working Back link (the Esc/focus-return guarantee moves to the Phase 4 modal); mobile menu (`Open navigation`, link "II work" → `#work`, `aria-current`, Esc); overflow at 320/390/768/1024/1440; axe A/AA desktop + mobile **in both themes** + one case study; reduced motion; print shows only `#resume`; portrait loads at 1122×1402 proportions, tilts on desktop pointer, `--portrait-scroll` > 0 after scroll, motion off at 390px and under reduced motion.
- [ ] `cyberscan.spec.ts`: selector stays `.project-cyberscan`, title wait → `toHaveTitle(/CyberScan/i, { timeout: 90_000 })`.
- [ ] `theme.spec.ts`: `defaults to dark`, `first visit follows prefers-color-scheme: light`, `toggle persists across reload`, `theme toggle works when localStorage throws` (init script overrides `Storage.prototype.setItem/getItem` to throw).
- [ ] `check-content.mjs`: new section ids, `__RESUME_AVAILABLE__` in `ResumeButton.tsx` + `ResumeSummary.tsx`, keep the bans (linkedin.com, `href="#"`, private repos, secrets), add `no style= attribute in dist HTML` and print the list of remaining placeholders.
- [ ] Run: `npm run build && npm run check:content`, preview on 4173, `npx playwright test`. Expected: all pass except a Render cold start beyond 90 s.
- [ ] Screenshots (`npm run capture`, desktop + mobile, both themes) and report Phase 1. Commit `feat(phase-1): gothic chrome skeleton, tokens, theme, pre-rendering`.

## Phase 2 — Boot sequence

### Task 2.1: Boot timeline + loader
**Files:** Create `src/boot/{BootSequence.tsx,boot.css,bootTimeline.ts,loadTracker.ts,bootAudio.ts,scramble.ts}`.
**Interfaces — Produces:**
```ts
export type LoadTracker = { track: (name: 'fonts'|'scene'|'points', weight: number, p: Promise<unknown>) => void; progress: () => number; done: Promise<void> }
export const createLoadTracker: () => LoadTracker
export const shouldBoot: () => boolean                 // !seen && !reducedMotion
export const replayBoot: () => void                    // dispatches 'rw:boot' (used by terminal)
export const scrambleTo: (target: string, progress: number, seed: number) => string   // left-to-right resolve, glyphs "#$%&*01<>/ABCDEF"
export const BOOT = { crtEnd: 480, termStart: 450, lineEvery: 230, termEnd: 1900, granted: 2150, doors: 2850, doorsDur: 900, fade: 240, minLoad: 2200, maxWait: 8000 } as const
```
- [ ] Unit-ish test via Playwright `page.evaluate` on an exposed `window.__rwBootTest` in dev? No. Test `scrambleTo` with a tiny `tests/unit/scramble.spec.ts` (Playwright test runner, imports the TS module directly): at progress 0 no target chars are guaranteed, at 1 the result equals "RANGER WAGAYEN", the length is always equal, and the revealed prefix grows monotonically.
- [ ] Implement the stages exactly per the brief §0 (CRT, terminal lines verbatim, hex dump, scanlines, SVG padlock with counter-rotating dashed rings + scan beam + label, name scramble + 3px bar + N%, ACCESS GRANTED glitch 520ms steps(8), shackle −18px overshoot, label "unlocked", fade 240ms, vault doors 900ms `cubic-bezier(.75,0,.2,1)`). On finish: dispatch `rw:boot-done`, remove `data-boot`, set `rw.boot.seen` at start.
- [ ] Skip: "Skip ›" button + any `keydown`/`pointerdown` → jump to doors. Sound toggle off by default (`rw.sound`), WebAudio-synth tick/zap/clunk/whoosh.
### Task 2.2: Boot tests
**Files:** Create `tests/boot.spec.ts`.
- [ ] Tests (`reducedMotion: 'no-preference'`): `boot plays on first visit and hides after doors`, `skip button jumps to doors`, `any key skips`, `does not replay in the same session` (reload → no overlay), `replays via rw:boot event`, `reduced motion skips boot entirely`, `overlay is aria-hidden and a status says Loading portfolio`, `pending boot layer fades by itself if JS never runs` (route-block the client JS → after 7 s `[data-boot]` layer opacity 0), `boot proceeds when scene load stalls` (route-delay the scene chunk 20 s → overlay gone by 9.5 s).
- [ ] LCP check: `PerformanceObserver('largest-contentful-paint')` in a test, expecting the LCP element not inside `.boot`. If it fails, render ACCESS GRANTED as SVG text.
- [ ] Report Phase 2 (record the boot as a frame sequence of screenshots), commit.

## Phase 3 — Particle portrait + padlock/network scene

### Task 3.1: Portrait points asset
**Files:** Create `scripts/make-portrait-points.mjs` (runs in Edge via Playwright: draws `ranger-portrait-640.webp` on a canvas, flood-fills the background from the borders (neighbour ΔE threshold), samples brightness+edges inside the mask), output `public/assets/portrait-points.bin` (header `u32 count`, then per point `u16 x, u16 y, u8 lum, u8 edge`), and `artifacts/portrait-mask.png` for visual review.
- [ ] Review the mask image visually; the hair, face, ears, neck and shirt must be in, and the background + bokeh out. Expected size ≤ 80 KB.
### Task 3.2: Stage + camera + quality
**Files:** Create `src/scene/{Stage.tsx,loadScene.ts,cameraPath.ts,quality.ts,visibility.ts,env.ts,bloom.ts}`.
**Interfaces — Produces:**
```ts
export const loadScene: () => Promise<{ mount: (el: HTMLElement, bus: SceneBus) => () => void }>
export type SceneBus = { scroll: number; pointer: { x: number; y: number }; drag: { dx: number; dy: number }; xray: number; redTeam: number; theme: Theme; assemble: number; emit: (e: 'attack-blocked') => void }
export const createQuality: (opts: { onChange: (q: { dpr: number; particles: 1|0.5; bloom: boolean }) => void }) => { sample: (dtMs: number) => void }
```
- [ ] Fixed canvas behind content, `aria-hidden`, `pointer-events:none`, DPR ≤ 2, frameloop switching on visibility (IntersectionObserver on `#intro,#lock,#work` + `document.visibilityState`).
### Task 3.3: Particle portrait, padlock, chains, globe, packets, HUD
**Files:** Create `src/scene/{ParticlePortrait.tsx,particles.glsl.ts,padlock/{Padlock.ts,ProceduralPadlock.tsx},Chains.tsx,NetworkGlobe.tsx,Packets.tsx,ShieldRing.tsx,labels.ts}`; Modify `src/sections/{Intro,Lock}.tsx` (drag + pointer listeners, HUD counter DOM).
- [ ] `PadlockProps = { open: number; tension: number; xray: number; theme: Theme }`. The GLB seam is a `Padlock` component that switches implementation on a `model` prop (`'procedural'` only for now).
- [ ] Attack cycle every 4 s ± 1 s: red packet → hit → tension pulse, shield ring pulse, `bus.emit('attack-blocked')` → HUD "attacks blocked this visit: N" (`aria-hidden`, plus static sr text "Decorative game counter").
### Task 3.4: Fallbacks + poster
**Files:** Create `scripts/capture-poster.mjs` → `public/assets/lock-poster.webp`; Modify `Lock.tsx`.
- [ ] Tests: `falls back to poster when WebGL is unavailable` (init script stubs `HTMLCanvasElement.prototype.getContext` → null for webgl/webgl2, poster visible, no page errors), `reduced motion never requests the scene chunk` (no request matching `/assets/scene-`), `scene chunk under 250 KB gzipped` (`scripts/check-bundle.mjs` gzip-sizes `dist/assets/scene-*.js`, wired into `check:content`).
- [ ] Report Phase 3 (screenshots of intro + lock, bundle numbers), commit.

## Phase 4 — Camera flight, Work layers, case-study transitions
### Task 4.1: Motion runtime
**Files:** Create `src/motion/{loadMotion.ts,lenis.ts,reveals.ts}`.
- [ ] `loadMotion()` dynamic-imports gsap+ScrollTrigger+lenis, syncs Lenis → `ScrollTrigger.update`, drives `gsap.ticker`, intercepts in-page anchor clicks with `lenis.scrollTo`, and is skipped under reduced motion. Scroll progress → `bus.scroll`, camera t along `cameraPath` with `power2.inOut` between waypoints.
- [ ] About portrait X-ray split on scroll: an X-ray-tinted duplicate of the portrait (`aria-hidden`) inside a clipping wrapper. The wrapper translates in X while its inner image counter-translates (transform-only reveal), and a vertical scan line rides the boundary: left normal, right X-ray blue.
- [ ] Particle portrait scroll scatter: `bus.scroll` over `#intro` → `uScatter` 0→1, so the particles stream toward the globe's node positions.
### Task 4.2: CyberScan exploded layers
**Files:** Modify `src/sections/Work.tsx` + `work.css`.
- [ ] 4 stage layers (crawler → checks → scoring → report), a pinned scrubbed timeline: explode (translateZ/rotateX), red beam sweeps, "checks" layer flagged (`data-flagged`), snap back. Reduced motion: a flat ordered list.
### Task 4.3: Card tilt + fly-in + case-study modal
**Files:** Create `src/components/CaseStudyModal.tsx`; Modify `ProjectCard.tsx`, `HomePage.tsx`.
- [ ] Clicking a card's case-study link (no modifier keys) → `preventDefault`, 600 ms fly-in (camera dolly + card scale), `<dialog>.showModal()` with `CaseStudy`, `history.pushState('/work/<id>/')`. Esc / close / Back → close, `history` restored, focus back on the link.
- [ ] Test (rewritten from the old dialog test): `case studies open as a modal, close with Escape and restore focus` for all six, `browser Back closes the case study`, `axe passes with case study open`.
- [ ] Report Phase 4, commit.

## Phase 5 — Demos, timeline, tools/skills, proof, contact
### Task 5.1: Before/after slider + hack-this
**Files:** Create `src/features/hackDetect.ts`, `src/components/{BeforeAfter,HackThis}.tsx`, `tests/hackthis.spec.ts`.
```ts
export type Verdict = { blocked: true; reason: string } | { blocked: false }
export const detectAttack: (input: string) => Verdict
```
- [ ] Tests: `' OR 1=1--` → BLOCKED · SQL tautology; `admin'; DROP TABLE users;--` → statement break; `1 UNION SELECT password FROM users` → UNION SELECT; `<script>alert(1)</script>` → script tag; `<img src=x onerror=alert(1)>` → event handler; `javascript:alert(1)` → javascript: URL; `O'Brien` and `Ranger Wagayen` → "✓ Clean input · accepted"; the result is in `aria-live="polite"`; no network request on submit (`page.on('request')` sees none after the click); slider moves with ArrowRight/End and its value is announced.
### Task 5.2: Timeline draw, tools, proof flip, contact orbit + signature
- [ ] Timeline line `scaleY` scrub; flags flip in (`rotateY` 90→0) once; chips orbit with CSS keyframes (transform), pausing on hover/focus-within; email copy → packet animation + `role=status` "Email copied"; signature `stroke-dashoffset` draw when `#contact` is reached. All static under reduced motion.
- [ ] Report Phase 5, commit.

## Phase 6 — X-ray, terminal, easter egg, heading decrypt
### Task 6.1: X-ray
**Files:** Create `src/features/xray.ts`, `src/components/{XrayScan,XrayNote}.tsx`.
- [ ] Tests: `holding Space enables x-ray and release disables it`, `Space in the hack-this input types a space`, `Space on a focused button activates it, not x-ray`, `x-ray pill toggles with aria-pressed`, `annotations become visible in x-ray`.
### Task 6.2: Terminal + easter egg
**Files:** Create `src/features/terminal/{Terminal.tsx,commands.ts,terminal.css}`, `src/features/easterEgg.ts`, `tests/terminal.spec.ts`.
```ts
export type CommandResult = { lines: string[]; action?: { kind: 'open'; id: ProjectId } | { kind: 'theme' } | { kind: 'boot' } | { kind: 'redteam' } | { kind: 'clear' } | { kind: 'close' } }
export const runCommand: (raw: string) => Promise<CommandResult>
```
- [ ] Tests (keyboard only): `~ opens terminal with focus in the input`, `~ typed into hack-this input does not open terminal`, `help lists all commands`, `whoami`, `ls projects lists six`, `open shopora opens the case study`, `theme flips theme`, `boot replays boot`, `wrong flag rejected`, `correct flag starts red team mode for ~5s`, `clear empties output`, `Escape closes and restores focus`.
### Task 6.3: Decrypt headings
- [ ] Scramble ≤ 600 ms on first view (IntersectionObserver), visual span `aria-hidden`, sr-only real text. Test: `heading accessible names are the real text during decrypt`.
- [ ] Report Phase 6, commit.

## Phase 7 — Performance, fallbacks, security, final tests, Lighthouse
### Task 7.1: Hardening + measurements
- [ ] Verify CSP in `dist`, referrer meta, `/.well-known/security.txt` served, all external links rel-safe (check-content), a `securitypolicyviolation` test across every route.
- [ ] Lighthouse mobile (local preview + live site) ×3 runs each, median; axe both; record LCP/CLS/TBT/Perf/A11y/BP/SEO side by side in `docs/superpowers/reports/2026-…-lighthouse.md`.
- [ ] Tune until Perf ≥ 90, LCP < 2.5 s, CLS < 0.05 locally (or report precisely what blocks it).
- [ ] README rewrite (structure, placeholders list, how to replace the signature/padlock GLB/resume, test commands). Final report, commit.
