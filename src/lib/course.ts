/** From the top of the side column to just below the empty scoresheet. */
export const SHEET_OFFSET = 224

/** The most of a run the ball can cover in a second. */
const TOP_SPEED = 0.35

const clamp = (v: number) => Math.max(0, Math.min(1, v))
/** Furthest the page can scroll. */
const scrollLimit = () => document.documentElement.scrollHeight - window.innerHeight

/** Eases 0 → 1, holding still outside that range. */
export const ease = (t: number) => (1 - Math.cos(Math.PI * clamp(t))) / 2

/**
 * The desktop run, in page coordinates: from under the empty scoresheet to the
 * end of the timeline, and how far along it the current scroll position is.
 */
export function measureRun(column: Element) {
  const grid = document.querySelector(".yg")
  if (!grid) return null
  const scrolled = window.scrollY
  const start = column.getBoundingClientRect().top + scrolled + SHEET_OFFSET
  const end = grid.getBoundingClientRect().bottom + scrolled
  const distance = Math.max(1, Math.min(end - window.innerHeight * 0.55, scrollLimit()))
  return { start, end, progress: clamp(scrolled / distance) }
}

/** The phone run: how far the timeline has scrolled under its pinned year bar. */
export function measureBar(grid: Element) {
  const scrolled = window.scrollY
  const box = grid.getBoundingClientRect()
  const from = box.top + scrolled
  const to = Math.min(box.bottom + scrolled - window.innerHeight * 0.6, scrollLimit())
  return clamp((scrolled - from) / Math.max(1, to - from))
}

/**
 * Rolls something towards the scroll position at its own gentle pace: a quick
 * flick down the page sets it off, but never throws it. Only runs while moving.
 */
export function followScroll(target: () => number, render: (progress: number) => void) {
  let progress: number | null = null
  let last = 0
  let frame = 0

  const tick = (now: number) => {
    const to = target()
    const dt = Math.min((now - last) / 1000, 0.04)
    last = now
    if (progress === null) progress = to
    const step = (to - progress) * (1 - Math.exp(-6 * dt))
    progress += Math.max(-TOP_SPEED * dt, Math.min(TOP_SPEED * dt, step))
    if (Math.abs(to - progress) < 0.0008) progress = to
    render(progress)
    frame = progress === to ? 0 : requestAnimationFrame(tick)
  }
  const wake = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  wake()
  window.addEventListener("scroll", wake, { passive: true })
  window.addEventListener("resize", wake)
  const stop = () => {
    cancelAnimationFrame(frame)
    window.removeEventListener("scroll", wake)
    window.removeEventListener("resize", wake)
  }
  return { wake, stop }
}
