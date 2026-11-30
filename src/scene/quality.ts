export type QualityLevel = { dpr: number; particles: 1 | 0.5; bloom: boolean }

type QualityOptions = {
  maxDpr: number
  onChange: (level: QualityLevel) => void
}

const FPS_FLOOR = 45
const SLOW_FOR_MS = 2000
const BUCKET_MS = 500
/** Longer frames come from a hidden tab or a debugger pause, not from rendering cost. */
const IGNORE_FRAME_MS = 250

const ladder = (maxDpr: number): QualityLevel[] => {
  const levels: QualityLevel[] = [{ dpr: maxDpr, particles: 1, bloom: true }]
  if (maxDpr > 1.5) levels.push({ dpr: 1.5, particles: 1, bloom: true })
  levels.push({ dpr: 1, particles: 0.5, bloom: true }, { dpr: 1, particles: 0.5, bloom: false })
  return levels
}

/**
 * Watches frame times and steps quality down (pixel ratio → particles → bloom) once the frame
 * rate has stayed under 45 fps for 2 s. It never steps back up during a visit, so quality
 * doesn't oscillate.
 */
export const createQuality = ({ maxDpr, onChange }: QualityOptions) => {
  const levels = ladder(Math.min(2, Math.max(1, maxDpr)))
  let index = 0
  let bucketTime = 0
  let bucketFrames = 0
  let slowTime = 0

  const closeBucket = () => {
    const fps = (bucketFrames * 1000) / bucketTime
    slowTime = fps < FPS_FLOOR ? slowTime + bucketTime : 0
    bucketTime = 0
    bucketFrames = 0
    if (slowTime < SLOW_FOR_MS || index >= levels.length - 1) return
    slowTime = 0
    index += 1
    onChange(levels[index]!)
  }

  return {
    sample: (frameMs: number) => {
      if (frameMs <= 0 || frameMs > IGNORE_FRAME_MS) return
      bucketTime += frameMs
      bucketFrames += 1
      if (bucketTime >= BUCKET_MS) closeBucket()
    },
    level: (): QualityLevel => levels[index]!,
  }
}
