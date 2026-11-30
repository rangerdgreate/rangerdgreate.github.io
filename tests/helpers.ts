import type { Page } from '@playwright/test'

/** Lets layout settle after a viewport resize: Chromium reports stale box sizes for one frame. */
export const settleLayout = (page: Page) =>
  page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))

export const hasNoHorizontalOverflow = async (page: Page) => {
  await settleLayout(page)
  return page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
}

/** Behave like a visitor who already saw the boot this session (for tests about other features). */
export const skipBoot = (page: Page) =>
  page.addInitScript(() => {
    try {
      sessionStorage.setItem('rw.boot.seen', '1')
    } catch {
      // Storage blocked: the boot is skipped anyway.
    }
  })
