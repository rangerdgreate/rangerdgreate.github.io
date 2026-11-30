const SEEN_KEY = 'rw.boot.seen'
export const BOOT_EVENT = 'rw:boot'
export const BOOT_DONE_EVENT = 'rw:boot-done'

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Written when a boot starts, so a reload mid-boot doesn't replay it. */
export const markBootSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    // Storage blocked: the head script already skips the boot when it can't read this key.
  }
}

/** Replays the boot (used by the terminal's `boot` command). */
export const replayBoot = () => window.dispatchEvent(new Event(BOOT_EVENT))
