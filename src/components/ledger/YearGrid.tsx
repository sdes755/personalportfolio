import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import { NOW, START_YEAR, month, timeline, type TimelineItem } from "@/data/timeline"
import { Ball } from "@/components/football/Pieces"
import YearPitch from "@/components/football/YearPitch"
import { cn } from "@/lib/utils"

/** Visible range: Jan 2022 to a little past today, so ongoing bars can fade out. */
const DOMAIN: [number, number] = [0, NOW + 4]
const pct = (v: number) => ((v - DOMAIN[0]) / (DOMAIN[1] - DOMAIN[0])) * 100
const years = Array.from({ length: Math.floor((NOW - 1) / 12) + 1 }, (_, i) => START_YEAR + i)
const yearLines = years.map((y) => pct(month(y, 1)))
const groups = ["Work", "Projects", "Education"] as const
/** Keeps links from the old site (/#experience, /#projects, /#education) working. */
const GROUP_ANCHORS = { Work: "experience", Projects: "projects", Education: "education" }

const RETRY_MS = 1000
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

type Nudge = { id: string; kind: "peek" | "glint" } | null

interface YearGridProps {
  /** The ball has reached the goal at the end of the timeline */
  onScore: () => void
  openId: string | null
  onOpenChange: (id: string | null) => void
}

/**
 * Roles, projects and study on one 2022 → now timeline. Rows open in place.
 * Until a visitor opens a row, one row at a time briefly peeks open (or, with
 * reduced motion, lights up) to show there is more inside.
 */
export default function YearGrid({ openId, onOpenChange, onScore }: YearGridProps) {
  const ref = useRef<HTMLDivElement>(null)
  const axisRef = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  const [drawn, setDrawn] = useState(false)
  const [everOpened, setEverOpened] = useState(false)
  const [nudge, setNudge] = useState<Nudge>(null)
  const baseId = useId()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setDrawn(true)
          io.disconnect()
        }
      },
      // any part of the grid well inside the screen counts, so the bars still
      // draw when the page opens scrolled down near the end of the timeline
      { threshold: 0, rootMargin: "0px 0px -15% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Each callout goes on whichever side of its tick has room, preferring the
  // side toward the middle; on very narrow screens it wraps to fit instead.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const place = () => {
      const bounds = el.getBoundingClientRect()
      for (const ms of el.querySelectorAll<HTMLElement>(".yg-ms")) {
        const label = ms.querySelector<HTMLElement>(":scope > span")
        if (!label) continue
        delete ms.dataset.wrap
        label.style.maxWidth = ""
        const tick = ms.getBoundingClientRect().left
        const room = { right: bounds.right - tick - 34, left: tick - bounds.left - 34 }
        const width = label.offsetWidth
        const prefer = ms.dataset.prefer === "left" ? "left" : "right"
        const other = prefer === "left" ? "right" : "left"
        let side: "left" | "right" =
          width <= room[prefer]
            ? prefer
            : width <= room[other]
              ? other
              : room.left > room.right
                ? "left"
                : "right"
        if (width > room[side]) {
          ms.dataset.wrap = ""
          label.style.maxWidth = `${Math.max(room[side], 80)}px`
          side = room[side] >= 80 ? side : prefer
        }
        ms.dataset.side = side
      }

      // neighbours on the same side of a bar must not run into each other: turn
      // the earlier one to the left of its tick, or else the later one to the right
      for (const track of el.querySelectorAll<HTMLElement>(".yg-track")) {
        const edge = track.getBoundingClientRect()
        for (const band of [".is-above", ".is-below"]) {
          const marks = [...track.querySelectorAll<HTMLElement>(`.yg-ms${band}`)]
          const span = (ms: HTMLElement) => {
            const tick = ms.getBoundingClientRect().left
            const reach = 30 + (ms.querySelector<HTMLElement>(":scope > span")?.offsetWidth ?? 0)
            return ms.dataset.side === "left" ? [tick - reach, tick] : [tick, tick + reach]
          }
          const clash = (a?: HTMLElement, b?: HTMLElement) =>
            !!a && !!b && span(a)[1] + 8 > span(b)[0]
          for (let i = 1; i < marks.length; i++) {
            const [before, a, b, after] = [marks[i - 2], marks[i - 1], marks[i], marks[i + 1]]
            if (!clash(a, b)) continue
            const was = a.dataset.side
            a.dataset.side = "left"
            if (span(a)[0] >= edge.left && !clash(before, a) && !clash(a, b)) continue
            a.dataset.side = was
            const wasB = b.dataset.side
            b.dataset.side = "right"
            if (span(b)[1] > bounds.right || clash(a, b) || clash(b, after)) b.dataset.side = wasB
          }
        }
      }

      // a year label that would run into "Now" keeps its line but hides its text
      const now = el.querySelector(".yg-tick.is-now")?.getBoundingClientRect()
      for (const tick of el.querySelectorAll<HTMLElement>(".yg-tick:not(.is-now)")) {
        const box = tick.getBoundingClientRect()
        const clash = !!now && box.left < now.right + 6 && box.right + 6 > now.left
        if (clash) tick.dataset.crowded = ""
        else delete tick.dataset.crowded
      }
    }
    place()
    // measure again once the web fonts have loaded, since label widths change
    let live = true
    document.fonts.ready.then(() => live && place())
    const ro = new ResizeObserver(place)
    ro.observe(el)
    // and whenever callouts are replaced, since new ones start out unplaced
    const mo = new MutationObserver(place)
    mo.observe(el, { childList: true, subtree: true })
    return () => {
      live = false
      ro.disconnect()
      mo.disconnect()
    }
  }, [])

  // Esc closes the open row (ignored while typing in the contact form).
  useEffect(() => {
    if (!openId) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return
      if (e.target instanceof Element && e.target.closest("input, textarea, select")) return
      onOpenChange(null)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [openId, onOpenChange])

  // The year axis sticks to the top while scrolling through the grid; give it
  // a frosted backing only once it is actually stuck over rows.
  useEffect(() => {
    const axis = axisRef.current
    if (!axis) return
    const io = new IntersectionObserver(
      ([e]) => setStuck(e.intersectionRatio < 1 && e.boundingClientRect.top <= 0),
      { threshold: 1, rootMargin: "-1px 0px 0px 0px" },
    )
    io.observe(axis)
    return () => io.disconnect()
  }, [])

  // One peek (or, with reduced motion, one glint) to show rows open; it waits
  // until the grid is on screen, not hovered and the tab is visible.
  useEffect(() => {
    const el = ref.current
    if (!el || !drawn || everOpened) return
    let inView = true
    let hovering = false
    const timers: number[] = []
    const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    const enter = () => (hovering = true)
    const leave = () => (hovering = false)
    el.addEventListener("pointerenter", enter)
    el.addEventListener("pointerleave", leave)

    const tick = () => {
      if (inView && !hovering && !document.hidden) {
        setNudge({ id: timeline[0].id, kind: reducedMotion() ? "glint" : "peek" })
        timers.push(window.setTimeout(() => setNudge(null), 1400))
        return
      }
      timers.push(window.setTimeout(tick, RETRY_MS))
    }
    timers.push(window.setTimeout(tick, 1700))

    return () => {
      timers.forEach(clearTimeout)
      io.disconnect()
      el.removeEventListener("pointerenter", enter)
      el.removeEventListener("pointerleave", leave)
      setNudge(null)
    }
  }, [drawn, everOpened])

  function toggle(id: string) {
    const next = openId === id ? null : id
    if (next) setEverOpened(true)
    onOpenChange(next)
  }

  let rowIndex = 0

  return (
    <>
      <div className="yg-intro">
        <div className="yg-legend" aria-hidden="true">
          <span>
            <i className="lg-role" />
            Role or study
          </span>
          <span>
            <i className="lg-proj" />
            Project
          </span>
          <span>
            <i className="lg-ms" />
            Highlight
          </span>
          <span>
            <i className="lg-now" />
            Ongoing
          </span>
        </div>
        <p className={cn("yg-hint", everOpened && "is-gone")}>
          Click any row for details · <kbd>Esc</kbd> to close
        </p>
        <p className="yg-quest">
          <svg viewBox="-12 -12 24 24" aria-hidden="true">
            <Ball />
          </svg>
          Scroll the ball into the goal to win a penalty
        </p>
      </div>
      <div ref={ref} className={cn("yg", drawn ? "is-drawn" : "is-drawing", openId && "has-open")}>
        <div ref={axisRef} className={cn("yg-axis", stuck && "is-stuck")} aria-hidden="true">
          <span />
          <div className="yg-ticks">
            {years.map((y) => (
              <span key={y} className="yg-tick" style={{ left: `${pct(month(y, 1))}%` }}>
                {y}
              </span>
            ))}
            <span className="yg-tick is-now" style={{ left: `${pct(NOW)}%` }}>
              Now
            </span>
            <YearPitch years={yearLines} now={pct(NOW)} onScore={onScore} />
          </div>
        </div>

        {/* one unbroken line per year, from the axis to the end of the timeline */}
        <div className="yg-lines" aria-hidden="true">
          <Guides />
        </div>

        {groups.map((group) => (
          <Fragment key={group}>
            <h3 className="yg-group" id={GROUP_ANCHORS[group]}>
              {group}
            </h3>
            {timeline
              .filter((t) => t.group === group)
              .map((item) => (
                <Row
                  key={item.id}
                  item={item}
                  index={rowIndex++}
                  open={openId === item.id}
                  nudge={nudge?.id === item.id ? nudge.kind : null}
                  panelId={`${baseId}-${item.id}`}
                  onToggle={() => toggle(item.id)}
                />
              ))}
          </Fragment>
        ))}
      </div>
    </>
  )
}

/** A faint line for each year, and the dashed "Now" line. */
function Guides() {
  return (
    <span className="yg-guides">
      {yearLines.map((at) => (
        <i key={at} style={{ left: `${at}%` }} />
      ))}
      <i className="is-now" style={{ left: `${pct(NOW)}%` }} />
    </span>
  )
}

/** Does a stacked (two-line) callout sit above (0) or below (1) this row's bar? */
const tallCallout = (item: TimelineItem, side: 0 | 1) =>
  item.milestones.some((m, k) => k % 2 === side && m.label.includes("\n"))

interface RowProps {
  item: TimelineItem
  index: number
  open: boolean
  nudge: "peek" | "glint" | null
  panelId: string
  onToggle: () => void
}

function Row({ item, index, open, nudge, panelId, onToggle }: RowProps) {
  const project = item.kind === "project"
  return (
    <div className={cn("yg-row", open && "is-open", nudge && `is-${nudge}`)} data-tape={item.tape}>
      <button
        type="button"
        className="yg-head"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        style={{ "--r": index } as CSSProperties}
      >
        <span className="yg-label">
          {item.title}
          <small>{item.subtitle}</small>
          <span className="sr-only">, {item.when}</span>
        </span>
        <span
          className="yg-track"
          aria-hidden="true"
          style={
            {
              "--pad-top": tallCallout(item, 0) ? "20px" : "0px",
              "--pad-bottom": tallCallout(item, 1) ? "20px" : "0px",
            } as CSSProperties
          }
        >
          <Guides />
          {item.spans.map(([a, b]) => {
            const ongoing = b >= NOW
            const end = ongoing ? NOW + 3 : b
            return (
              <i
                key={a}
                className={cn(
                  "yg-bar",
                  project && "is-project",
                  item.accent && "is-accent",
                  ongoing && "is-ongoing",
                )}
                style={{ left: `${pct(a)}%`, width: `${pct(end) - pct(a)}%` }}
              />
            )
          })}
          {item.milestones.map((m, k) => {
            const at = pct(m.at)
            return (
              <i
                key={m.at}
                className={cn("yg-ms", k % 2 ? "is-below" : "is-above")}
                data-prefer={at > 68 ? "left" : "right"}
                style={{ left: `${at}%`, "--m": k } as CSSProperties}
              >
                <svg className="yg-arc" viewBox="0 0 30 30">
                  <path d="M1 30 C 1 16, 9 5, 27 3" pathLength={1} />
                  <circle className="yg-star" cx="1" cy="30" r="2.6" />
                  <circle className="yg-tip" cx="28" cy="3" r="1.2" />
                </svg>
                <span>
                  {m.label.split("\n").map((line, i) => (
                    <Fragment key={line}>
                      {i > 0 && <br />}
                      {line}
                    </Fragment>
                  ))}
                </span>
              </i>
            )
          })}
        </span>
        <span className="yg-chevron" aria-hidden="true">
          <svg viewBox="0 0 12 12">
            <path d="M2.5 4.5 6 8l3.5-3.5" />
          </svg>
        </span>
      </button>

      <div id={panelId} className="yg-detail" role="region" aria-label={item.title} inert={!open}>
        <div>
          <div className="yg-body">
            <p className="yg-when">{item.when}</p>
            {item.award && <p className="yg-award">★ {item.award}</p>}
            {item.image && (
              <img
                className="yg-shot"
                width={1600}
                height={item.imageHeight}
                src={item.image}
                alt={item.imageAlt ?? ""}
                loading="lazy"
                decoding="async"
              />
            )}
            <p className="yg-summary">{item.summary}</p>
            {item.points.length > 0 && (
              <ul className="yg-points">
                {item.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
            {item.tech.length > 0 && (
              <ul className="yg-tech" aria-label="Technologies">
                {item.tech.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
