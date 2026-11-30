// Lazy motion runtime: smooth scrolling (Lenis) synced to GSAP ScrollTrigger, and the
// scroll-scrubbed effects. Never loaded under prefers-reduced-motion; everything it animates
// has a readable static state without it. DOM animation is transform/opacity (plus the
// --xray-split custom property, which only drives transforms).
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { MODAL_CLOSE_EVENT, MODAL_OPEN_EVENT } from '../components/CaseStudyModal'

gsap.registerPlugin(ScrollTrigger)

type Cleanup = () => void

/** Pointer clicks on in-page links glide there; keyboard activation keeps the native jump (and focus move). */
const smoothAnchors = (lenis: Lenis): Cleanup => {
  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.detail === 0 || event.button !== 0 || event.metaKey || event.ctrlKey) return
    const link = event.target instanceof Element ? event.target.closest('a') : null
    if (!link || link.classList.contains('skip-link') || link.origin !== window.location.origin) return
    if (link.pathname !== window.location.pathname || !link.hash) return
    const target = document.getElementById(link.hash.slice(1))
    if (!target) return
    event.preventDefault()
    window.history.pushState(null, '', link.hash)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    // Lenis already honours the page's scroll-padding-top (header height + 1rem).
    lenis.scrollTo(target)
  }
  document.addEventListener('click', onClick)
  return () => document.removeEventListener('click', onClick)
}

/** The page behind an open case study must not scroll. */
const pauseForModal = (lenis: Lenis): Cleanup => {
  const stop = () => lenis.stop()
  const start = () => lenis.start()
  window.addEventListener(MODAL_OPEN_EVENT, stop)
  window.addEventListener(MODAL_CLOSE_EVENT, start)
  return () => {
    window.removeEventListener(MODAL_OPEN_EVENT, stop)
    window.removeEventListener(MODAL_CLOSE_EVENT, start)
  }
}

/** CyberScan: the four layers explode into 3D, a red beam sweeps and flags "checks", then they snap back. */
const explodeLayers = (): Cleanup => {
  const stack = document.querySelector<HTMLElement>('.poster__stack')
  const list = stack?.querySelector<HTMLElement>('.poster__layers')
  const beam = stack?.querySelector<HTMLElement>('.poster__beam')
  const checks = stack?.querySelector<HTMLElement>('.layer--checks')
  if (!stack || !list || !beam || !checks) return () => {}
  const layers = gsap.utils.toArray<HTMLElement>('.layer', list)
  // Gentler tilt on narrow screens so the exploded stack stays inside the viewport.
  const narrow = window.innerWidth < 700
  const tilt = narrow ? { rotateX: 36, rotateZ: -10, scale: 0.84 } : { rotateX: 42, rotateZ: -20, scale: 0.9 }
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: list,
      start: 'top 85%',
      end: 'bottom 15%',
      scrub: 0.6,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (self.progress >= 0.5) checks.dataset.flagged = 'true'
        else delete checks.dataset.flagged
      },
    },
  })
  timeline
    .to(list, { ...tilt, duration: 0.35, ease: 'power2.inOut' }, 0)
    // Each layer lifts toward the viewer (crawler highest) and spreads apart vertically.
    .to(
      layers,
      {
        z: (index) => (layers.length - 1 - index) * (narrow ? 50 : 80),
        y: (index) => (index - (layers.length - 1) / 2) * (narrow ? 14 : 26),
        duration: 0.35,
        ease: 'power2.out',
      },
      0,
    )
    .fromTo(beam, { y: 0, opacity: 0 }, { opacity: 1, duration: 0.04, ease: 'none' }, 0.36)
    .to(beam, { y: () => stack.offsetHeight, duration: 0.28, ease: 'none' }, 0.36)
    .to(beam, { opacity: 0, duration: 0.05, ease: 'none' }, 0.62)
    .to(list, { rotateX: 0, rotateZ: 0, scale: 1, duration: 0.3, ease: 'back.out(1.6)' }, 0.7)
    .to(layers, { z: 0, y: 0, duration: 0.3, ease: 'back.out(1.6)' }, 0.7)
  return () => {
    timeline.scrollTrigger?.kill()
    timeline.kill()
    gsap.set([list, ...layers, beam], { clearProps: 'transform,opacity' })
    delete checks.dataset.flagged
  }
}

/** About: the X-ray scan line sweeps across the portrait as it scrolls through the viewport. */
const xrayPortrait = (): Cleanup => {
  const figure = document.querySelector<HTMLElement>('.portrait-composition')
  if (!figure) return () => {}
  const tween = gsap.fromTo(
    figure,
    { '--xray-split': 0.08 },
    {
      '--xray-split': 0.92,
      ease: 'none',
      scrollTrigger: { trigger: figure, start: 'top 75%', end: 'top 15%', scrub: 0.4 },
    },
  )
  return () => {
    tween.scrollTrigger?.kill()
    tween.kill()
    figure.style.removeProperty('--xray-split')
  }
}

/** Experience: the timeline's line draws itself as the section scrolls by. */
const drawTimeline = (): Cleanup => {
  const timeline = document.querySelector<HTMLElement>('.timeline')
  if (!timeline) return () => {}
  const tween = gsap.fromTo(
    timeline,
    { '--line-progress': 0 },
    {
      '--line-progress': 1,
      ease: 'none',
      scrollTrigger: { trigger: timeline, start: 'top 80%', end: 'bottom 50%', scrub: 0.5 },
    },
  )
  return () => {
    tween.scrollTrigger?.kill()
    tween.kill()
    timeline.style.removeProperty('--line-progress')
  }
}

/** Proof: the flag cards flip in, one after another, when the section arrives. */
const flipFlags = (): Cleanup => {
  const flags = gsap.utils.toArray<HTMLElement>('.flag')
  const section = document.getElementById('proof')
  if (!flags.length || !section) return () => {}
  gsap.set(flags, { opacity: 0, rotateY: 90, transformPerspective: 900 })
  const trigger = ScrollTrigger.create({
    trigger: section,
    start: 'top 75%',
    once: true,
    onEnter: () =>
      gsap.to(flags, { opacity: 1, rotateY: 0, duration: 0.6, ease: 'expo.out', stagger: 0.12, clearProps: 'transform' }),
  })
  return () => {
    trigger.kill()
    gsap.killTweensOf(flags)
    gsap.set(flags, { clearProps: 'opacity,transform' })
  }
}

/** Contact: the signature writes itself (an SVG stroke animation) when it comes into view. */
const drawSignature = (): Cleanup => {
  const path = document.querySelector<SVGPathElement>('.signature path')
  if (!path) return () => {}
  gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 })
  const tween = gsap.to(path, {
    strokeDashoffset: 0,
    duration: 1.8,
    ease: 'power2.inOut',
    scrollTrigger: { trigger: path.ownerSVGElement ?? path, start: 'top 95%' },
  })
  return () => {
    tween.scrollTrigger?.kill()
    tween.kill()
    gsap.set(path, { clearProps: 'strokeDasharray,strokeDashoffset' })
  }
}

export const startMotion = (): Cleanup => {
  const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  const cleanups = [
    smoothAnchors(lenis),
    pauseForModal(lenis),
    explodeLayers(),
    xrayPortrait(),
    drawTimeline(),
    flipFlags(),
    drawSignature(),
  ]
  ScrollTrigger.refresh()
  // Sections render lazily (content-visibility), so the page's height settles as you scroll:
  // re-measure every trigger whenever it changes.
  let refreshTimer = 0
  const resizeObserver = new ResizeObserver(() => {
    window.clearTimeout(refreshTimer)
    refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150)
  })
  resizeObserver.observe(document.body)
  return () => {
    resizeObserver.disconnect()
    window.clearTimeout(refreshTimer)
    for (const cleanup of cleanups) cleanup()
    gsap.ticker.remove(tick)
    lenis.destroy()
  }
}
