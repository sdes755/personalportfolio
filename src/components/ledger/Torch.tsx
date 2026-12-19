import { useEffect, useRef } from "react"

/**
 * A soft glow that follows the mouse across the whole page.
 * Fixed to the viewport, so it stays with the cursor while scrolling.
 * On touch screens it rests in the top-right corner; with reduced motion
 * it tracks the cursor without easing.
 */
export default function Torch() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const snap = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const target = { x: window.innerWidth * 0.7, y: window.innerHeight * 0.25 }
    const pos = { ...target }
    let frame = 0

    const tick = () => {
      pos.x = snap ? target.x : pos.x + (target.x - pos.x) * 0.12
      pos.y = snap ? target.y : pos.y + (target.y - pos.y) * 0.12
      el.style.setProperty("--x", `${pos.x}px`)
      el.style.setProperty("--y", `${pos.y}px`)
      frame = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.5 ? requestAnimationFrame(tick) : 0
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      target.x = e.clientX
      target.y = e.clientY
      el.classList.add("is-lit")
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onLeave = () => el.classList.remove("is-lit")

    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return <div ref={ref} className="torch" aria-hidden="true" />
}
