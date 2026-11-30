/** Boot timeline in milliseconds, from the brief (§0). */
export const BOOT = {
  crtEnd: 480,
  termStart: 450,
  lineEvery: 230,
  /** Progress can't reach 100% before this, even if everything is cached. */
  minLoad: 2200,
  /** If assets still haven't loaded by now, grant access anyway and let them pop in later. */
  maxWait: 8000,
  grantedHold: 700,
  fade: 240,
  doorsDelay: 60,
  doors: 900,
} as const

export type BootLine = { label: string; status: 'OK' | 'ARMED' | 'PROGRESS' }

export const BOOT_LINES: readonly BootLine[] = [
  { label: 'initializing ranger.sec kernel', status: 'OK' },
  { label: 'mounting /projects (6 found)', status: 'OK' },
  { label: 'verifying signatures', status: 'OK' },
  { label: 'arming honeypot: webguard', status: 'ARMED' },
  { label: 'scanning visitor… friendly', status: 'OK' },
  { label: 'decrypting portfolio', status: 'PROGRESS' },
]

export const BOOT_NAME = 'RANGER WAGAYEN'
