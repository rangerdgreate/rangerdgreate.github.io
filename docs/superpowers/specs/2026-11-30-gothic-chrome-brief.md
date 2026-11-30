# Original brief — "Gothic chrome × security" portfolio rebuild

Verbatim copy of the owner's brief (2026-11-30). The design doc
`2026-11-30-gothic-chrome-portfolio-design.md` records how it is built and every
call made where the brief leaves room. If the two disagree, the design doc wins
only where it says so explicitly; otherwise this brief wins.

---

You are a senior creative front-end engineer (WebGL + motion + accessibility). Rebuild my personal portfolio in my existing repo to match the design spec below. Work in phases, show me results after each phase, and never break the existing tests.

## CONTEXT
- Repo: rangerdgreate/rangerdgreate.github.io (deployed to GitHub Pages via the existing workflow)
- Current stack: React 19 + TypeScript + Vite, lucide-react, Playwright + @axe-core/playwright tests, self-hosted fonts, data files in src/data (profile.ts, projects.ts, credentials.ts).
- Keep: the data-file structure, the accessibility tests, reduced-motion support, honest project notes (private repos, AI-assisted, group roles). Replace: the fantasy "shrine" theme, the 2D starfield canvas and the CSS fake-3D camera flight.
- Portrait already exists: public/assets/ranger-portrait-640.webp and ranger-portrait-1122.webp.

## WHO I AM (use exactly; never invent stats, numbers or quotes)
- Ranger Aganon F. Wagayen ("Ranger Wagayen", handle: rangerdgreate)
- 4th-year BS Information Technology, major in Computer Security, PHINMA Araullo University; Rizal, Nueva Ecija; Class of 2027
- Now: OJT as QA for admin accounts + full-stack developer on a Google Apps Script + Google Sheets system
- Projects: CyberScan (Python/Flask web vulnerability scanner, solo), WebSentry (free Pentest-Tools-style scanner, Python/Flask, new), Shopora (React/TS/Node/Express/MongoDB e-commerce + delivery; roles, 2FA, CSRF, rate limiting; live demo exists), WebGuard (OpenCanary honeypot capstone, my role: Project Manager), RAVEN (AI real-estate assistant on Apps Script + Sheets), Stellar/Soroban workshop (training)
- Contact: wagayenranger@gmail.com, github.com/rangerdgreate
- Placeholders I'll fill later; render them visibly as [BRACKETS]: [YEAR] dates, [CyberScan build time], [Oracle certification titles], [LinkedIn URL], [next learning topic], project screenshots.

## VISUAL DIRECTION: "Gothic chrome × security"
- Mood: dark, premium, cinematic. One hero object (a chrome padlock), restraint everywhere else.
- Colors: background #04060B with a soft radial navy glow (#0E1A3A); text #DCE6F7; muted #8EA0BF; body #B4C3DC; lines #22314F; accent X-ray blue #5B8CFF; attack red #FF4D5E; "OK" teal #3FE0D0; chrome = a vertical gradient of white → light silver → dark steel → silver.
- Type: Cinzel (display + uppercase labels with wide letter-spacing, chrome gradient on big titles), Inter (body), JetBrains Mono (labels, terminal, HUD). Self-host them like the current fonts.
- Details: thin 1px corner-bracket frames, Roman numerals I–V as section markers, thin divider grids.
- Day/night toggle in the nav: "☾ red team" (default, dark) and "☀ blue team" (light: cream #F3F1EC, ink #11141A, brushed-steel lock). Persist the choice in localStorage inside try/catch; respect prefers-color-scheme on first visit.

## PAGE STRUCTURE (top to bottom)

### 0. BOOT SEQUENCE (the signature moment; first visit per session only)
Total ~3.8s. The progress bar is driven by REAL asset loading (fonts + 3D chunk) with a 2.2s minimum. Never fake a long wait beyond what is loading.
1. 0–480ms, CRT power-on: a black screen; a bright horizontal line (scaleY 0.004, brightness ×4) snaps open to full height.
2. 450–1900ms, terminal: JetBrains Mono 18px lines appear every ~230ms with a blinking block cursor:
   > initializing ranger.sec kernel ........ [ OK ]
   > mounting /projects (6 found) .......... [ OK ]
   > verifying signatures .................. [ OK ]
   > arming honeypot: webguard ............. [ ARMED ]
   > scanning visitor… friendly ............ [ OK ]
   > decrypting portfolio .................. [ N% ]
   Background: a faint blue hex dump scrolling upward (opacity ~0.16) + subtle CRT scanlines.
3. Right side: a chrome padlock (small 3D or SVG) inside two counter-rotating dashed rings; a glowing blue scan beam sweeps it up and down; label "scanning lock…".
4. Bottom: my name scrambles from random glyphs (#$%&*01<>/ABCDEF) and resolves left-to-right into "RANGER WAGAYEN" in sync with a thin 3px glowing X-ray-blue progress bar + "N%".
5. ~2150ms, ACCESS GRANTED: a dark overlay, then "ACCESS GRANTED" in chrome Cinzel (~108px) with a 520ms RGB-split glitch (red/blue text-shadow offsets, steps(8)) settling into a blue glow; the padlock shackle springs open (translateY −18px, overshoot easing); label → "unlocked".
6. ~2850ms, vault doors: the boot UI fades (240ms) and the screen splits horizontally into top/bottom halves with glowing blue edges, sliding out (900ms, cubic-bezier(.75,0,.2,1)) to reveal the particle-portrait intro, which then starts assembling.
- "Skip ›" button (plus any key or click) jumps straight to the doors. Mark it seen in sessionStorage so it never replays in the same session; the terminal command `boot` replays it.
- Optional sound toggle, OFF by default: soft key ticks, a glitch zap, a heavy unlock "clunk", a door whoosh.
- Accessibility: the real page content is already in the DOM underneath (not blocked); the boot overlay is aria-hidden with a visually hidden "Loading portfolio" status; prefers-reduced-motion → skip the boot entirely.

### 1. Nav
"R · W" monogram; links "I about · II work · III experience · IV proof · V contact"; theme toggle; "hold SPACE · x-ray" pill; "Resume ↓" button.

### 2. Intro: particle portrait
My portrait rendered as thousands of glowing blue particles (sample the image brightness on a canvas, draw as GPU points). After the boot, the particles fly in and assemble my face (~1.2s); the mouse gently repels nearby particles; on scroll they break apart and stream into the network below. Title "Ranger Wagayen" in chrome Cinzel; subline "Computer Security student · I build web systems, then attack them before anyone else can."

### 3. "Nothing Gets In." (main 3D scene)
A real-time chrome padlock wrapped in chains, at the center of a glowing network globe (nodes = my projects, labeled with HTML overlays: CyberScan, WebSentry, Shopora, WebGuard). Cyan data packets travel along curved links; every few seconds a red attack packet flies in and hits the lock, the chains tighten, a shield ring pulses, and the HUD counter "attacks blocked this visit: N" increments (clearly a game counter, not a real stat). Drag to orbit with damping; slight cursor parallax.

### 4. I · Hi, I'm Ranger
The clear portrait in a chrome corner frame, tilting slightly toward the cursor. A vertical X-ray scan line sweeps across it on scroll: left side normal, right side X-ray blue. Heading "The defender behind the lock." plus a 2×2 info grid: Studying / Based in / Right now / Focus.

### 5. II · Work
CyberScan as a film-poster title ("CyberScan." in big chrome, then "Solo project · Python / Flask · build time [X weeks]"). On scroll the project explodes into 3D layers (crawler → checks → scoring → report), a red scan beam passes through and flags the "checks" finding layer, then the layers snap back. Below: cards for WebSentry, Shopora and WebGuard (WebGuard styled red: "The bait was set."). Cards tilt toward the cursor; clicking one flies the camera in and opens a case-study page (Problem → What I built → How I secured it → What I learned).

### 6. "Try it yourself." (two working demos)
a) Before/after slider: a mock website vs. CyberScan-style findings, labeled "sample data". Accessible range input + drag handle.
b) "Hack this" safe practice form: client-side only, nothing is sent anywhere. Detect classic patterns (' OR 1=1, comment/statement breaks, UNION SELECT, <script>, on*= handlers, javascript:) and show "⛔ BLOCKED · <reason>"; otherwise "✓ Clean input · accepted". Announce results with aria-live.

### 7. III · Experience
A dated timeline whose line draws itself on scroll (2026–now OJT; [YEAR] WebGuard PM; [YEAR] CyberScan). Then "A day in my OJT" (morning QA test cases → afternoon Apps Script tasks → night own projects) and a "Currently learning" card.

### 8. Tools + Skills
A tools grid (icon tiles: Python, Flask, React, Node, MongoDB, Apps Script, Kali, Burp Suite) + a Skills checklist.

### 9. IV · Proof
Certificates as "flag captured" cards that flip in (flag{oracle}, flag{stellar}…), linking to the verification URLs in credentials.ts.

### 10. V · Contact
"Let's Collaborate." in big chrome. Contact chips (email, GitHub, [LinkedIn]) slowly orbit; clicking email copies it and sends a packet animation. My signature draws itself with an SVG stroke animation at the very end.

## GLOBAL FEATURES
- X-ray mode: hold SPACE (or a floating button on mobile) → a blue scan line sweeps the screen and everything behind it turns X-ray: 3D objects become glowing see-through shells, and sections reveal small annotations (stack, security headers, architecture). Release to return. Don't hijack SPACE while focus is in an input, button or link.
- Hidden terminal: press ~ to open an overlay terminal with commands: help, whoami, ls projects, open <project>, contact, theme, boot, flag <value>, clear. Esc closes it. Fully keyboard accessible.
- Easter egg: a flag hidden in an HTML comment and a console.log message. Entering it with `flag <value>` in the terminal triggers "red team mode": red lighting and a packet storm for ~5s.
- Heading text: titles decrypt from scrambled characters into the real words (≤600ms), using SplitText or a small custom effect; the real text stays in the DOM for screen readers.

## TECH
- 3D: three + @react-three/fiber + @react-three/drei; postprocessing bloom ONLY on emissive elements. Build the padlock + chains procedurally (chain links = torus geometry) with a chrome MeshPhysicalMaterial + a small HDR environment map, so no heavy model download is needed (structure the code so a Blender .glb can replace it later).
- Motion: GSAP + ScrollTrigger (+ SplitText). Smooth scroll: Lenis, synced to ScrollTrigger.
- One shared WebGL canvas behind the page; a camera path (CatmullRom spline) through sections driven by scroll scrub.
- Motion tokens: durations 150 / 300 / 600 / 1200ms; easing expo.out for entrances, power2.inOut for the camera. Animate only transform and opacity in the DOM.

## PERFORMANCE + FALLBACKS (required)
- All text content is in the HTML immediately; pre-render at build time so the page has real content without JavaScript (fixes the current "needs JavaScript" blank page).
- Lazy-load the 3D chunk after first paint; target ≤ 250 KB gzipped for the 3D code.
- Targets: Lighthouse mobile ≥ 90, LCP < 2.5s, CLS < 0.05, smooth 60fps scrolling on a mid-range Android phone.
- Adaptive quality: cap DPR at 2; if fps < 45 for 2s, then lower DPR, cut particles, disable bloom. No WebGL → a static poster image. prefers-reduced-motion → no boot, no scrub, no particles: a static padlock render and simple fades. Pause rendering when the tab is hidden or the canvas is off-screen (frameloop "demand" when idle).

## ACCESSIBILITY
- WCAG 2.1 AA: contrast ≥ 4.5:1 (check the light theme too), visible focus rings, real <button>/<a>/<label>, skip link, logical heading order (one h1).
- All 3D and decorative SVG aria-hidden, with text equivalents nearby. Never disable pointer events on the visible section.
- Existing Playwright + axe tests must pass; add tests for the boot skip + once-per-session behavior, the terminal (keyboard only), the hack-this demo, theme persistence and reduced motion.

## SECURITY HARDENING (this is a security portfolio, so the site itself is proof)
- A strict Content-Security-Policy via a meta tag (no unsafe-inline scripts; hash or nonce any inline code), Referrer-Policy, and a /.well-known/security.txt.
- No third-party trackers. All external links use rel="noopener noreferrer".
- A small "How this site is hardened" note in the footer.

## BUILD PHASES
1. Design tokens, fonts, layout skeleton with all real content + placeholders, theme toggle, pre-rendering.
2. Boot sequence exactly as specified, with skip/replay, once-per-session and the reduced-motion path.
3. Particle portrait intro + the padlock/network 3D scene.
4. Scroll camera flight, the Work scan-beam layers and the case-study pages.
5. The demos, timeline, tools/skills, proof flags, contact orbit + signature.
6. X-ray mode, the terminal and the easter egg.
7. Performance tuning, fallbacks, security headers and new tests; run Lighthouse + axe and report the numbers side by side with the current live site.

---

## Answers given after the brief

- **Tests (2026-11-30):** option A — "never break the existing tests" means keep every
  guarantee the current tests check, and update their selectors/labels to the new design
  (new h1 "Ranger Wagayen", roman-numeral nav, case-study pages instead of dialogs, new
  section ids). Do not keep legacy hooks just to satisfy old selectors.
- **WebGuard (2026-11-30):** confirmed — WebGuard is the OpenCanary honeypot capstone;
  Ranger's role was Project Manager. Replace the "browser extension + OTP server" wording.
- **Design doc approved (2026-11-30)**, including all [call] items and the branch/commit process.
