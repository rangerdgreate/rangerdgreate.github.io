// Boot sounds, synthesized with WebAudio (no audio files). Off by default; the choice
// lasts for the session. The AudioContext is only created after the user turns sound on.

export type BootSound = 'tick' | 'zap' | 'clunk' | 'whoosh'

const STORAGE_KEY = 'rw.sound'
let context: AudioContext | null = null
let noise: AudioBuffer | null = null

const readEnabled = () => {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === 'on'
  } catch {
    return false
  }
}

let enabled = typeof window === 'undefined' ? false : readEnabled()

const audio = () => {
  if (!context) context = new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

const noiseBuffer = (ctx: AudioContext) => {
  if (noise) return noise
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return noise
}

const envelope = (ctx: AudioContext, peak: number, attack: number, release: number) => {
  const gain = ctx.createGain()
  const now = ctx.currentTime
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(peak, now + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + release)
  gain.connect(ctx.destination)
  return gain
}

const tone = (ctx: AudioContext, type: OscillatorType, from: number, to: number, seconds: number, peak: number) => {
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(from, ctx.currentTime)
  osc.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + seconds)
  osc.connect(envelope(ctx, peak, 0.004, seconds))
  osc.start()
  osc.stop(ctx.currentTime + seconds + 0.05)
}

const filteredNoise = (ctx: AudioContext, seconds: number, peak: number, sweep: [number, number, number]) => {
  const source = ctx.createBufferSource()
  source.buffer = noiseBuffer(ctx)
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 1.4
  const now = ctx.currentTime
  filter.frequency.setValueAtTime(sweep[0], now)
  filter.frequency.exponentialRampToValueAtTime(sweep[1], now + seconds * 0.45)
  filter.frequency.exponentialRampToValueAtTime(sweep[2], now + seconds)
  source.connect(filter)
  filter.connect(envelope(ctx, peak, seconds * 0.3, seconds * 0.7))
  source.start()
  source.stop(now + seconds + 0.05)
}

const SOUNDS: Record<BootSound, (ctx: AudioContext) => void> = {
  tick: (ctx) => tone(ctx, 'square', 2200, 1600, 0.025, 0.025),
  zap: (ctx) => tone(ctx, 'sawtooth', 1400, 70, 0.2, 0.05),
  clunk: (ctx) => {
    tone(ctx, 'sine', 110, 42, 0.26, 0.3)
    filteredNoise(ctx, 0.09, 0.12, [500, 300, 200])
  },
  whoosh: (ctx) => filteredNoise(ctx, 0.9, 0.09, [300, 2200, 240]),
}

export const bootSound = {
  enabled: () => enabled,
  setEnabled: (on: boolean) => {
    enabled = on
    try {
      sessionStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
    } catch {
      // Storage blocked: the choice still applies to this boot.
    }
    if (on) audio()
  },
  play: (sound: BootSound) => {
    if (!enabled) return
    try {
      SOUNDS[sound](audio())
    } catch {
      // Audio unavailable (no device, policy): stay silent.
    }
  },
}
