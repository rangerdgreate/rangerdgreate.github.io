export type LoadTracker = {
  /** Adds an asset; its weight counts toward progress once the promise settles (success or failure). */
  track: (name: string, weight: number, pending: Promise<unknown>) => void
  /** 0..1 share of tracked weight that has settled. */
  progress: () => number
}

export const createLoadTracker = (): LoadTracker => {
  let total = 0
  let settled = 0
  return {
    track: (_name, weight, pending) => {
      total += weight
      const settle = () => {
        settled += weight
      }
      pending.then(settle, settle)
    },
    progress: () => (total === 0 ? 1 : settled / total),
  }
}

/** Resolves when an <img> has decoded (or failed), without blocking on it forever. */
export const imageReady = (image: HTMLImageElement | null): Promise<unknown> => {
  if (!image) return Promise.resolve()
  if (image.complete) return Promise.resolve()
  return new Promise((resolve) => {
    image.addEventListener('load', resolve, { once: true })
    image.addEventListener('error', resolve, { once: true })
  })
}
