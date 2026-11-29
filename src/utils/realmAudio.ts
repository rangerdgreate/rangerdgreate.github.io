// Opt-In Procedural Web Audio Synthesis (Zero external audio files; muted by default)

const CHIME_NOTES = [587.33, 659.25, 783.99, 880.0, 1046.5] // D5 E5 G5 A5 C6 pentatonic

class RealmAudioController {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private active = false
  private lastChimeAt = 0
  private chimeIndex = 0
  private detachHoverListeners: (() => void) | null = null

  public isEnabled(): boolean {
    return this.active
  }

  public toggle(): boolean {
    if (this.active) {
      this.disable()
      return false
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false
    }
    this.enable()
    return this.active
  }

  public enable(): void {
    if (this.active) return
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    if (!this.ctx) {
      const ctx = new AudioCtx()
      this.ctx = ctx

      const master = ctx.createGain()
      master.gain.setValueAtTime(0.0001, ctx.currentTime)
      master.connect(ctx.destination)
      this.masterGain = master

      // 1. Subtle procedural wind ambience (bandpass-filtered pink-ish noise + slow LFO)
      const bufferLen = ctx.sampleRate * 3
      const noiseBuffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate)
      const data = noiseBuffer.getChannelData(0)
      let b0 = 0
      let b1 = 0
      let b2 = 0
      for (let i = 0; i < bufferLen; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.997 * b0 + white * 0.029
        b1 = 0.985 * b1 + white * 0.032
        b2 = 0.95 * b2 + white * 0.048
        data[i] = (b0 + b1 + b2) * 0.25
      }

      const noise = ctx.createBufferSource()
      noise.buffer = noiseBuffer
      noise.loop = true

      const windFilter = ctx.createBiquadFilter()
      windFilter.type = 'bandpass'
      windFilter.frequency.setValueAtTime(320, ctx.currentTime)
      windFilter.Q.setValueAtTime(3.8, ctx.currentTime)

      const windLfo = ctx.createOscillator()
      windLfo.type = 'sine'
      windLfo.frequency.setValueAtTime(0.14, ctx.currentTime)
      const windLfoGain = ctx.createGain()
      windLfoGain.gain.setValueAtTime(95, ctx.currentTime)
      windLfo.connect(windLfoGain)
      windLfoGain.connect(windFilter.frequency)

      const windGain = ctx.createGain()
      windGain.gain.setValueAtTime(0.09, ctx.currentTime)

      noise.connect(windFilter)
      windFilter.connect(windGain)
      windGain.connect(master)

      // 2. Soft harmonic sanctuary drone (A3 + E4 ultra-gentle sine)
      const padA = ctx.createOscillator()
      padA.type = 'sine'
      padA.frequency.setValueAtTime(220, ctx.currentTime)
      const padE = ctx.createOscillator()
      padE.type = 'sine'
      padE.frequency.setValueAtTime(329.63, ctx.currentTime)
      const padGain = ctx.createGain()
      padGain.gain.setValueAtTime(0.014, ctx.currentTime)
      padA.connect(padGain)
      padE.connect(padGain)
      padGain.connect(master)

      noise.start()
      windLfo.start()
      padA.start()
      padE.start()
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }

    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now)
      this.masterGain.gain.exponentialRampToValueAtTime(0.85, now + 0.35)
    }

    this.active = true
    this.attachChimeListeners()
    this.playChime(783.99)
  }

  public disable(): void {
    if (!this.active) return
    this.active = false
    this.detachHoverListeners?.()
    this.detachHoverListeners = null

    if (this.ctx && this.masterGain) {
      const ctx = this.ctx
      const now = ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now)
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
      window.setTimeout(() => {
        if (!this.active && ctx.state === 'running') {
          void ctx.suspend()
        }
      }, 210)
    }
  }

  public playChime(freqOverride?: number): void {
    if (!this.active || !this.ctx || !this.masterGain) return
    const nowMs = performance.now()
    if (nowMs - this.lastChimeAt < 130) return
    this.lastChimeAt = nowMs

    const ctx = this.ctx
    const now = ctx.currentTime
    const freq = freqOverride ?? CHIME_NOTES[this.chimeIndex++ % CHIME_NOTES.length]

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)

    const overtone = ctx.createOscillator()
    overtone.type = 'triangle'
    overtone.frequency.setValueAtTime(freq * 2, now)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.exponentialRampToValueAtTime(0.026, now + 0.015)
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.34)

    const overtoneGain = ctx.createGain()
    overtoneGain.gain.setValueAtTime(0.006, now)

    osc.connect(env)
    overtone.connect(overtoneGain)
    overtoneGain.connect(env)
    env.connect(this.masterGain)

    osc.start(now)
    overtone.start(now)
    osc.stop(now + 0.36)
    overtone.stop(now + 0.36)
  }

  private attachChimeListeners(): void {
    this.detachHoverListeners?.()
    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const target = event.target as HTMLElement | null
      const interactive = target?.closest('a, button')
      if (interactive) {
        this.playChime()
      }
    }
    document.addEventListener('pointerover', onPointerOver, { passive: true })
    this.detachHoverListeners = () => {
      document.removeEventListener('pointerover', onPointerOver)
    }
  }
}

export const realmAudio = new RealmAudioController()
