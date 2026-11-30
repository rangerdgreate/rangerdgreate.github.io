export const RED_TEAM_EVENT = 'rw:redteam'
const DURATION_MS = 5000
const PACKETS = 28

let timer: number | undefined

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** A short storm of red packets flying in from the edges toward the centre (transform/opacity). */
const packetStorm = () => {
  const layer = document.createElement('div')
  layer.className = 'redteam-storm'
  layer.setAttribute('aria-hidden', 'true')
  document.body.append(layer)
  const { innerWidth: width, innerHeight: height } = window
  const animations: Animation[] = []
  for (let i = 0; i < PACKETS; i++) {
    const packet = document.createElement('span')
    layer.append(packet)
    const angle = Math.random() * Math.PI * 2
    const distance = Math.hypot(width, height) * 0.6
    const fromX = Math.cos(angle) * distance
    const fromY = Math.sin(angle) * distance
    animations.push(
      packet.animate(
        [
          { transform: `translate(${fromX}px, ${fromY}px) scale(1)`, opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { transform: 'translate(0px, 0px) scale(0.4)', opacity: 0 },
        ],
        { duration: 900 + Math.random() * 700, delay: Math.random() * (DURATION_MS - 1800), easing: 'ease-in', fill: 'both' },
      ),
    )
  }
  Promise.allSettled(animations.map((animation) => animation.finished)).then(() => layer.remove())
}

/** Red team mode: ~5 s of red lighting and a packet storm (the easter egg's reward). */
export const startRedTeam = () => {
  const html = document.documentElement
  html.dataset.redteam = 'on'
  window.dispatchEvent(new CustomEvent<boolean>(RED_TEAM_EVENT, { detail: true }))
  if (!reducedMotion()) packetStorm()
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    delete html.dataset.redteam
    window.dispatchEvent(new CustomEvent<boolean>(RED_TEAM_EVENT, { detail: false }))
  }, DURATION_MS)
}
