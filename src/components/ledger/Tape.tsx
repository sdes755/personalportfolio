import { useEffect, useRef, useState } from "react"
import { animate, motion, useMotionValue, useMotionValueEvent } from "motion/react"
import { tape, tapeOrder, tapeTotal, type TapeLine } from "@/data/tape"
import type { PenaltyScore } from "@/components/football/Penalty"
import { spring } from "@/lib/motion"
import { cn } from "@/lib/utils"

type Printed = TapeLine & { key: string; kind?: "total" | "you" }

function Ball() {
  return (
    <svg className="tape-ball" viewBox="0 0 12 12" aria-hidden="true">
      <circle cx="6" cy="6" r="5.25" />
      <path d="M6 3.9 7.9 5.3 7.2 7.5H4.8L4.1 5.3Z" />
    </svg>
  )
}

/** How long the full-time result stays up before the sheet rolls itself away. */
const ROLL_AFTER_MS = 1800
const roll = { duration: 1.8, ease: [0.45, 0, 0.35, 1] } as const
/** Roll thickness in px: as the paper first curls, and with the whole sheet on it. */
const THIN = 8
const THICK = 22
/** Paper left hanging behind the finished roll. */
const TAIL = 20
/** Creases that travel over the roll, showing it turn. */
const CREASES = [0, 1, 2]

interface TapeProps {
  /** How many sections the football has reached so far */
  reached: number
  penalties: PenaltyScore
}

/**
 * The scoresheet: a football match sheet in the margin. Each section adds its
 * "goals" as the football draws level with it, with the year written like a
 * match minute, and the final whistle goes once everything has been seen. A
 * visitor who takes a penalty gets their own line at the end.
 *
 * After full time it rolls up like a paper scroll; clicking rolls or unrolls it.
 */
export default function Tape({ reached, penalties }: TapeProps) {
  const [rolled, setRolled] = useState(false)
  const [shotsSeen, setShotsSeen] = useState(0)
  const body = useRef<HTMLDivElement>(null)
  const roller = useRef<HTMLDivElement>(null)
  // 0 is flat, 1 is fully rolled. Driven by hand rather than through `animate`
  // props, which jump straight to the end for visitors with Reduce Motion on.
  const wound = useMotionValue(0)
  const printedSections = tapeOrder.slice(0, reached)
  const lines: Printed[] = printedSections.flatMap((s) =>
    tape[s].map((l) => ({ ...l, key: `${s}-${l.label}-${l.value}` })),
  )
  // events slot into their place in time as the ball reaches each section
  lines.sort((a, b) => a.at - b.at)
  const done = printedSections.length === tapeOrder.length
  if (done) lines.push({ ...tapeTotal, key: "total", kind: "total" })
  if (penalties.shots > 0) {
    const value = `${penalties.goals}/${penalties.shots}`
    lines.push({ label: "You (pens)", value, at: Infinity, key: "you", kind: "you" })
  }

  useEffect(() => {
    if (!done || shotsSeen > 0) return
    const timer = window.setTimeout(() => setRolled(true), ROLL_AFTER_MS)
    return () => clearTimeout(timer)
  }, [done, shotsSeen])

  // a penalty opens the sheet again, so its line can be seen going on
  if (penalties.shots !== shotsSeen) {
    setShotsSeen(penalties.shots)
    setRolled(false)
  }

  useEffect(() => {
    const winding = animate(wound, rolled ? 1 : 0, roll)
    return () => winding.stop()
  }, [rolled, wound])

  useMotionValueEvent(wound, "change", (p) => {
    const sheet = body.current
    const tube = roller.current
    if (!sheet || !tube) return
    const paper = (sheet.scrollHeight - TAIL) * p
    sheet.style.height = p === 0 ? "" : `${sheet.scrollHeight - paper}px`

    // every turn adds a layer, so the roll's area grows with the paper on it
    const size = Math.sqrt(THIN ** 2 + (THICK ** 2 - THIN ** 2) * p) * Math.min(1, p / 0.05)
    const label = Math.max(0, (p - 0.96) / 0.04)
    tube.style.height = `${size}px`
    tube.style.setProperty("--label", `${label}`)
    tube.querySelectorAll("i").forEach((crease, k) => {
      const angle = (k / CREASES.length) * 2 * Math.PI - paper / 9
      crease.style.top = `${(size / 2) * (1 - Math.cos(angle))}px`
      crease.style.opacity = `${Math.max(0, Math.sin(angle)) * (1 - label)}`
    })
  })

  return (
    <aside className={cn("tape", rolled && "is-rolled")} aria-label="Scoresheet">
      <button
        type="button"
        className="tape-head num"
        disabled={!done}
        aria-expanded={!rolled}
        onClick={() => setRolled(!rolled)}
      >
        <span>Scoresheet</span>
        <span className={cn("tape-ft", done && "is-on")}>FT</span>
      </button>
      <div ref={body} className="tape-body" aria-hidden={rolled}>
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
              <span className={cn(l.kind && "is-ink")}>{l.value}</span>
            </motion.li>
          ))}
        </ol>
        {lines.length === 0 && <p className="tape-empty num">scroll to kick off</p>}
      </div>
      <div ref={roller} className="tape-roll num" aria-hidden="true">
        {CREASES.map((k) => (
          <i key={k} />
        ))}
        <span>click to unroll</span>
      </div>
    </aside>
  )
}
