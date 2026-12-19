import { useEffect, useState } from "react"
import { flushSync } from "react-dom"

type Theme = "light" | "dark"

const savedTheme = () => {
  try {
    return localStorage.getItem("theme")
  } catch {
    return null
  }
}

const current = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light")

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#0e0c0a" : "#f4f6f8")
}

/**
 * Sun ↔ moon toggle at the top right. The sun's rays fold away and a second
 * circle slides in to turn the disc into a crescent; the page itself switches
 * with a circular reveal from the button where the browser supports it.
 */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(current)

  // Follow the system setting until the visitor picks one themselves.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = () => {
      if (savedTheme()) return
      const next: Theme = mq.matches ? "dark" : "light"
      apply(next)
      setTheme(next)
    }
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const next: Theme = theme === "dark" ? "light" : "dark"
    try {
      localStorage.setItem("theme", next)
    } catch {
      /* private mode: the choice just won't persist */
    }
    const switchTheme = () => {
      apply(next)
      setTheme(next)
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!document.startViewTransition || reduce) {
      switchTheme()
      return
    }
    const { clientX: x, clientY: y } = e
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const t = document.startViewTransition(() => flushSync(switchTheme))
    t.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: 550,
            easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        )
      })
      // a second click mid-reveal skips the first transition; the theme still switches
      .catch(() => {})
  }

  const dark = theme === "dark"
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id="theme-bite">
          <rect x="-4" y="-4" width="32" height="32" fill="#fff" />
          <circle className="bite" cx="12" cy="12" r="7" fill="#000" />
        </mask>
        <circle className="disc" cx="12" cy="12" r="5" mask="url(#theme-bite)" />
        <g className="rays">
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </g>
      </svg>
    </button>
  )
}
