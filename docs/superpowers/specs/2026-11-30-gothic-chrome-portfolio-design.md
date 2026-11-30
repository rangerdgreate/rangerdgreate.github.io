# Design — "Gothic chrome × security" portfolio rebuild

Date: 2026-11-30 · Owner: Ranger Wagayen · Source brief: `2026-11-30-gothic-chrome-brief.md`

The brief is the spec for *what* the page contains, the timings, colours, type and
copy. This document does not repeat it. It records the intent, the constraints found
in the repo, the approach, and every decision the brief leaves open. Items marked
**[call]** are the builder's decisions, made without the owner and open to correction.

## 1. Intent

A recruiter or security lead should come away with two impressions: Ranger builds real
web systems, and he thinks like an attacker about them. The site is evidence of both.
It looks premium and cinematic (the padlock scene and the boot moment), and it is
also a hardened, accessible, honest artifact. Strict CSP, no trackers, AA contrast,
works without JavaScript, and project notes that never overclaim.

### Goals
- Every section from the brief, in order, with real content and visible `[PLACEHOLDER]`s.
- Pre-rendered HTML: full text content without JavaScript.
- One shared WebGL canvas, lazy-loaded, with adaptive quality and a poster fallback.
- The site's own security posture is visible and verifiable (CSP, security.txt, footer note).
- Tests keep every guarantee the current suite checks (option A), plus the new ones.

### Non-goals
- No CMS, no backend, no analytics, no contact form that sends data anywhere.
- No real scanning of anything. Demos are client-side and say so.
- No Blender model now. The code only leaves a seam for one.

### Anti-goals (would be a failure even if it "works")
- Any invented stat, quote, date, feature or role. Placeholders stay visible instead.
- A boot that waits longer than the real loading needs, or that blocks keyboard or screen-reader users.
- 3D that makes the text hard to read, or that drops frames on a mid-range phone without degrading.
- A security portfolio that ships `unsafe-inline` scripts or third-party requests.

## 2. Constraints found in the repo

| Constraint | Consequence |
|---|---|
| GitHub Pages user site, `base: '/'`, deploys `dist/` via `upload-pages-artifact@v3` | No HTTP headers. CSP and Referrer-Policy go in `<meta>`. `frame-ancestors`, HSTS and X-Frame-Options can't be set, and the footer note says so honestly. `.well-known/` ships because v3 includes dotfiles. Keep v3. |
| Tests run against `vite preview` on :4173 in **Edge**, `reducedMotion: 'reduce'` by default | The existing suite never sees the boot. New boot/motion tests opt into `no-preference`. |
| `check-content.mjs` asserts section ids, `__RESUME_AVAILABLE__` in specific files, bans `linkedin.com` and `href="#"` | It's updated with the new ids and files. `[LinkedIn URL]` renders as non-link text until a real URL exists. |
| No resume PDF in `public/resume/` | "Resume ↓" keeps today's honest fallback: a print-only resume summary (`#resume`), printed with `window.print()`. It becomes a download link once the PDF is added. |
| `credentials.ts` already has the 3 Oracle titles + verify URLs | Those are used. `[Oracle certification titles]` isn't needed. |
| `projects.ts` describes WebGuard as browser extension + OTP server | Owner confirmed (2026-11-30): WebGuard is the OpenCanary honeypot capstone, Ranger = Project Manager, group-owned. The old wording is replaced. |
| Baseline: 8 pass, 1 fail, 1 skip. The fail is the CyberScan live-demo test (Render cold start) | Pre-existing and network-dependent. **[call]** That test waits up to 90 s for the real title instead of 5 s. Same guarantee, tolerant of cold starts. |
| CyberScan has a verified live demo (`liveDemos.ts`) | It stays linked from the poster and case study. |

## 3. Approach

The brief fixes the stack (R3F + drei + postprocessing, GSAP + ScrollTrigger, Lenis,
pre-rendering), so the remaining question is only *how the pieces are wired*. One
sensible way:

- **Pre-render with a tiny custom SSR step, not a framework.** `vite build` (client) +
  `vite build --ssr src/entry-server.tsx`, then `scripts/prerender.mjs` renders each
  route with `react-dom/server` into `dist/**/index.html`. The client hydrates with
  `hydrateRoot`. Alternatives considered: `vite-plugin-ssr`/Vike and Astro would pull
  in a framework and a routing model for ~8 static routes. A headless-browser
  snapshot would capture animation state and is fragile. Both were rejected.
- **Three bundles.** `main` (React, all sections, theme, terminal, demos), `motion`
  (gsap + ScrollTrigger + lenis, dynamic import after first paint), and `scene` (three +
  R3F + the bits of drei + postprocessing + scenes, dynamic import after first paint;
  budget ≤ 250 KB gz, measured every phase). The page is complete without the last two.
- **[call] Plain `postprocessing` (not `@react-three/postprocessing`)** driven from one
  `useFrame`. Bloom uses a high luminance threshold, and only `toneMapped=false` emissive
  materials exceed it, so bloom hits only emissive elements. Smaller, and easy to turn off
  under adaptive quality.
- **[call] drei only where it earns its bytes.** Orbit damping, HTML labels and the FPS
  monitor are ~30–60 lines each and custom-written, because they also need to work with
  a canvas that sits *behind* the DOM. If a drei import is cheap and fits (e.g. `useTexture`),
  use it. If the scene chunk exceeds 250 KB gz, the fallback is to drop drei entirely
  before touching anything visible.

## 4. Architecture

```
index.html            CSP/referrer meta, theme+boot inline script (sha256 in CSP), HTML-comment flag
src/
  entry-client.tsx    hydrateRoot; kicks off motion + scene imports after first paint
  entry-server.tsx    render(url) → HTML string per route
  App.tsx             route switch: "/" home, "/work/<id>/" case study, 404
  data/               profile.ts, projects.ts, credentials.ts (+ experience, tools in profile.ts)
  design/             tokens.css, fonts.css, base.css, utilities (corner frames, chrome text)
  components/         Nav, ThemeToggle, Placeholder, SectionMarker, Decrypt, CornerFrame, ...
  sections/           Intro, Lock, About, Work, Demos, Experience, Tools, Proof, Contact, Footer
  boot/               BootSequence (DOM/SVG/CSS only, no 3D dependency), bootAudio
  scene/              (lazy) Stage canvas, cameraPath, ParticlePortrait, Padlock (+GLB seam),
                      Chains, NetworkGlobe, Packets, adaptiveQuality, xrayMaterial
  motion/             (lazy) lenis+ScrollTrigger setup, section reveals, timeline draw
  features/           xray, terminal, easterEgg, sound
public/
  .well-known/security.txt, assets/fonts/*, assets/lock-poster.webp, assets/portrait-points.bin
scripts/              prerender.mjs, vendor-fonts.mjs (Cinzel/Inter/JetBrains Mono),
                      make-portrait-points.mjs, capture-poster.mjs, check-content.mjs
```

### Routes (all pre-rendered)
`/` (home) · `/work/<id>/` for cyberscan, websentry, shopora, webguard, raven, stellar ·
`/404.html` ("access denied" page). The sitemap lists `/` + the six case studies.

### Section ids, order, markers
`#intro` (the one h1: "Ranger Wagayen") → `#lock` → `#about` (I) → `#work` (II) → `#demos`
→ `#experience` (III) → `#tools` → `#proof` (IV) → `#contact` (V) → footer, plus a
print-only `#resume` summary. Nav links: "I about · II work · III experience · IV proof ·
V contact".

## 5. Decisions per area

### Theme
- `<html data-theme="dark|light">`. The inline head script reads `localStorage['rw.theme']`
  (try/catch), else `prefers-color-scheme`, and sets the attribute before first paint, so there's no flash.
- Toggle button shows "☾ red team" / "☀ blue team". Its accessible name contains the visible
  text plus what it switches to.
- **[call]** Light-theme accents are darkened variants (blue/red/teal) chosen to reach
  ≥ 4.5:1 on cream. Phase 1 computes and records them in `tokens.css`.
- 3D lock: the dark theme uses polished chrome. The light theme uses brushed steel (higher
  roughness, lighter environment).

### Boot (Phase 2)
- Pure DOM/SVG/CSS + a small rAF clock. It doesn't depend on the 3D chunk, so it can
  report that chunk's loading honestly.
- The inline head script sets `data-boot="pending"` when it's the first visit this session
  and motion is allowed. CSS paints the black CRT pre-state from the first frame, so there's
  no flash of the page before the boot. Failsafe: a CSS-only fade removes the pending
  layer after 6 s if JS never runs.
- Progress = min(time-based floor, real loaded fraction). Weights: fonts 20%, scene chunk
  60%, portrait points 20%. "ACCESS GRANTED" fires at max(2150 ms, load complete). If
  loading takes more than 8 s, it proceeds anyway and the scene fades in when ready.
- `sessionStorage['rw.boot.seen']` is set when the boot starts. The terminal `boot` command replays it.
- The overlay is `aria-hidden`. "Skip ›" and the sound toggle sit *outside* the aria-hidden
  layer (avoiding focusable-inside-aria-hidden). Any key or click skips. A `role=status`
  sr-only element says "Loading portfolio", then "Portfolio loaded".
- **[call]** Sounds are synthesized with WebAudio (no audio files), off by default, and the
  choice is remembered for the session.
- **[call]** LCP guard: "ACCESS GRANTED" must not become the LCP element. Phase 2 measures,
  and if needed it renders as SVG text.

### Shared canvas + camera (Phases 3–4)
- One fixed `<canvas>` behind the content (`aria-hidden`, `pointer-events:none`). Sections
  that need interaction (the lock's drag-to-orbit, the portrait's mouse repel) attach listeners
  to *their own section element* and feed the scene. The visible section always keeps its
  pointer events.
- World layout: the portrait sits at waypoint 0, the lock/globe at waypoint 1, and ambient
  network at the rest. A `CatmullRomCurve3` through the waypoints maps whole-page scroll
  progress → curve t, with `power2.inOut` between waypoints.
- Frameloop: "always" while a 3D-bearing section is on screen and the tab is visible,
  "demand"/"never" otherwise.
- Adaptive quality: DPR starts at min(devicePixelRatio, 2). If fps < 45 for 2 s, step down
  DPR (2 → 1.5 → 1), halve the particles, then disable bloom. It never steps back up within a visit.
- No WebGL: `lock-poster.webp`, captured from the real scene by `scripts/capture-poster.mjs`.
- Reduced motion: the scene chunk is **not downloaded**. The poster image shows the
  static padlock, with simple opacity fades and no scrub, particles, boot or Lenis.

### Particle portrait
- **[call]** Precomputed at build time by `make-portrait-points.mjs`. It flood-fills the
  studio background from the image borders to get a person mask, then samples
  brightness + edges inside the mask into a compact binary (~12k points desktop; the client
  takes every other point on mobile). This avoids the light background turning into a wall of
  particles, and avoids runtime image processing.
- One `THREE.Points` + `ShaderMaterial`. Uniforms drive assemble (1.2 s expo.out after
  the boot doors), mouse repel, scroll scatter → stream toward the globe, and x-ray.

### Padlock, chains, globe
- `Padlock` component interface `{ open, tension, xray, theme }`. `ProceduralPadlock`
  builds the body (rounded extrude + bevel), keyhole, and tube shackle. A future `GltfPadlock`
  can implement the same interface.
- Chains: `InstancedMesh` of torus links (scaled oval, alternating 90°) along curves that
  wrap the body.
- Material: `MeshPhysicalMaterial` chrome. **[call]** The environment map is generated in
  code (PMREM of a small procedural "studio" scene with blue rim panels) instead of a downloaded
  `.hdr`. Same look, zero download, and an HDR file can be swapped in later.
- Globe: a faint lat/long wire sphere, four project nodes (CyberScan, WebSentry, Shopora,
  WebGuard) and filler nodes, with curved links and cyan packets moving along them. Every
  ~4 s a red attack packet hits the lock: chains tighten, the shield ring pulses, and the HUD
  counter increments. The HUD says "attacks blocked this visit: N · game counter".
- Node labels are DOM elements positioned by projecting node positions each frame
  (transform only), `aria-hidden`. An adjacent visible list names the four projects as the
  text equivalent.

### Work (Phase 4)
- **[call]** The CyberScan exploded layers (crawler → checks → scoring → report) are **DOM
  with CSS 3D transforms**, scrubbed by ScrollTrigger, not WebGL planes. Text stays crisp
  and readable, only transform/opacity animate, and screen readers get the four stages as
  an ordered list.
- Cards (WebSentry, Shopora, WebGuard — WebGuard in attack red, "The bait was set.") tilt
  toward the cursor. RAVEN and Stellar appear in a smaller "Also in the lab" row.
- Case studies: real pre-rendered pages at `/work/<id>/` that work without JS. From the
  home page, clicking a card plays the fly-in (canvas dolly + card scale), then opens the
  same case study as a full-screen modal with `pushState`. Esc / close / Back return focus
  to the card. A direct visit renders the standalone page.
- Case-study copy: Problem / What I built / How I secured it are written **only from
  `projects.ts` + the brief**. **[call]** "What I learned" is a visible placeholder
  (`[What I learned — your words]`) for every project. Nothing in the data supports writing
  it for him.

### Demos, Experience, Tools, Proof, Contact (Phase 5)
- Before/after slider: native `<input type=range>` (labelled) drives the split, and the
  drag handle mirrors it. Every finding is labelled "sample data".
- Hack-this form: no `action`, `preventDefault`, and CSP `form-action 'none'` as a
  belt-and-braces proof. Pattern list per brief. Result in `aria-live="polite"`.
- Timeline: 2026–now OJT · [YEAR] WebGuard PM · [YEAR] CyberScan. The line is a
  transform-scaled element scrubbed by ScrollTrigger.
- Tools grid icons: **[call]** Simple Icons brand paths (CC0) via the `simple-icons`
  package's named exports (tree-shaken, 8 icons). Each tile has a text label.
- Skills checklist: from `skillGroups` in `profile.ts`, no proficiency levels invented.
- Proof: the 3 Oracle credentials as flags (`flag{oracle_ai_foundations}` etc.), keeping the
  "Verify Credential" link text. **[call]** `flag{stellar}` links to the public workshop repo
  and says "workshop · no certificate issued". It doesn't pretend to be a credential.
- Contact chips orbit (CSS transform; they pause on hover/focus and sit static under
  reduced motion). Email chip: copies + packet animation, and a real `mailto:` link stays
  next to it.
- **[call] Signature:** no signature file exists. The page ships a hand-authored monoline
  script path as a stand-in, and the README explains how to replace it with a traced SVG
  of his real signature.

### Global features (Phase 6)
- X-ray: hold Space (ignored when focus is in input/textarea/select/button/a/
  contenteditable, or when the terminal/modal is open). The nav pill doubles as a toggle
  button (`aria-pressed`) for touch and keyboard users. The scan line is a transform sweep,
  and annotations fade in timed to the line's position. The 3D gets a screen-space sweep
  uniform, so shells turn X-ray exactly behind the line. A live region announces on/off.
- Terminal: `~` or `` ` `` opens it (unless typing in a field). `role=dialog`, labelled input,
  `role=log` output, Esc closes and focus returns. Commands per brief, with `open <project>`
  opening the case study.
- Easter egg: the flag sits in an `index.html` comment + one `console.log`. The terminal
  compares a SHA-256 digest (Web Crypto), and red-team mode runs ~5 s (scene uniform + DOM tint).
- Heading decrypt: **[call]** a small custom effect, not SplitText. The real heading text
  stays in an sr-only span, and the visible scrambling copy is `aria-hidden`. Max 600 ms, and
  it's skipped under reduced motion.

### Security (Phase 7, scaffolded from Phase 1)
- CSP meta (production build only; Vite dev needs inline HMR):
  `default-src 'self'; script-src 'self' 'sha256-…'; style-src 'self'; img-src 'self' data: blob:;
  font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'none';
  form-action 'none'; upgrade-insecure-requests`. The hash is computed by a Vite plugin at build.
  **Consequence:** pre-rendered markup must contain **no `style="…"` attributes** (a strict
  `style-src` blocks them, and hydration won't repair them). Runtime styles go through CSSOM
  (allowed), and everything else uses classes or data attributes.
- `<meta name="referrer" content="no-referrer">`. `public/.well-known/security.txt`
  (Contact, Expires ≤ 1 yr, Preferred-Languages, Canonical).
- Footer "How this site is hardened" lists what's enforced and what GitHub Pages can't do.
- A test asserts zero `securitypolicyviolation` events across the whole page.

## 6. Testing (option A)

- `portfolio.spec.ts` is rewritten to the new names, with every guarantee kept: Shopora + CyberScan
  links are safe/honest; no private-repo links; 3 "Verify Credential" links; case studies
  open, close with Esc and restore focus (all six); mobile menu + active indicator; no
  horizontal overflow at 320–1440; axe A/AA desktop + mobile + open case study, **in both
  themes**; reduced motion; print shows only the resume summary; portrait loads at true
  proportions and tilts on desktop, not on mobile.
- New: `boot.spec.ts` (skip via button/key, once per session, `boot` replay,
  reduced-motion skip), `terminal.spec.ts` (keyboard-only), `hackthis.spec.ts`,
  `theme.spec.ts` (persistence, prefers-color-scheme first visit), `nojs.spec.ts`
  (content without JS), `csp.spec.ts` (no violations).
- Phase 7: Lighthouse mobile + axe, run against the local build and the current live site,
  reported side by side.

## 7. Process

- Work on branch `redesign/gothic-chrome`. Commit at the end of each phase. **Nothing is
  pushed** (pushing `main` deploys), so the live site is untouched until the owner merges.
- After each phase: build, typecheck, content check, the full test suite, bundle sizes,
  screenshots, and a short report to the owner.
- Old shrine files (FantasyShrineStage, RealmBootIntro, RealmDepthMinimap,
  StarfieldWarpCanvas, useRealmCameraFlight, realmAudio, portrait.css, old fonts) are
  deleted in Phase 1 once their replacements exist.

## 8. Left to the builder

Exact easing curves within the motion tokens, the particle shader details, the chain
routing, globe node positions, filler node count, the poster capture angle, and the
annotation wording for X-ray mode (stack, headers and architecture facts taken only from
the data files and this site's real config).
