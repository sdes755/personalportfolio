import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { tape, tapeOrder, tapeTotal, type TapeLine, type TapeSection } from "@/data/tape"
import { spring } from "@/lib/motion"
import { cn } from "@/lib/utils"

type Printed = TapeLine & { key: string; kind?: "total" }

/**
 * The scoresheet: a football match sheet in the margin. Each section adds its
 * "goals" as it scrolls into view, with the year written like a match minute,
 * and the final whistle goes once everything has been seen.
 */
function Ball() {
  return (
    <svg className="tape-ball" viewBox="0 0 12 12" aria-hidden="true">
      <circle cx="6" cy="6" r="5.25" />
      <path d="M6 3.9 7.9 5.3 7.2 7.5H4.8L4.1 5.3Z" />
    </svg>
  )
}

export default function Tape() {
  const [printedSections, setPrintedSections] = useState<TapeSection[]>([])

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-tape]")]
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const id = entry.target.getAttribute("data-tape") as TapeSection
          const upTo = tapeOrder.indexOf(id)
          if (upTo === -1) continue
          // Print this section and any earlier ones skipped by a fast scroll, in order.
          setPrintedSections((prev) =>
            prev.length > upTo ? prev : tapeOrder.slice(0, upTo + 1),
          )
        }
      },
      { rootMargin: "0px 0px -35% 0px", threshold: 0 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const lines: Printed[] = printedSections.flatMap((s) =>
    tape[s].map((l) => ({ ...l, key: `${s}-${l.label}-${l.value}` })),
  )
  // events slot into their place in time as each section scrolls into view
  lines.sort((a, b) => a.at - b.at)
  const done = printedSections.length === tapeOrder.length
  if (done) lines.push({ ...tapeTotal, key: "total", kind: "total" })

  return (
    <aside className="tape" aria-hidden="true">
      <p className="tape-head num">
        <span>Scoresheet</span>
        <span className={cn("tape-ft", done && "is-on")}>FT</span>
      </p>
      <ol className="tape-lines num">
        {lines.map((l) => (
          <motion.li
            key={l.key}
            layout="position"
            className={cn("tape-line", l.kind && `is-${l.kind}`)}
            initial={{ opacity: 0, y: -6, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={spring}
          >
            <span className="tape-label">
              {!l.kind && <Ball />}
              {l.label}
            </span>
            <span className={cn(l.kind === "total" && "is-ink")}>{l.value}</span>
          </motion.li>
        ))}
      </ol>
      {lines.length === 0 && <p className="tape-empty num">scroll to kick off</p>}
    </aside>
  )
}
