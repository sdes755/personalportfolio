import { useEffect, useRef, useState } from "react"
import { Ball, Shirt } from "@/components/football/Pieces"
import { SHEET_OFFSET, ease, followScroll, measureRun } from "@/lib/course"
import { tapeOrder, type TapeSection } from "@/data/tape"
import { cn } from "@/lib/utils"

const WIDTH = 200
/** How far above the end of the course the ball comes to rest in the net. */
const NET_REST = 14
/** From the top of a timeline row to roughly its middle. */
const ROW_MIDDLE = 40
/** Where each obstacle sits, as a fraction of the course. */
const CONES = [0.1, 0.17, 0.24]
const HURDLE = 0.35
const DEFENDER = 0.49
const WALL = 0.66
/** The ball's line: [fraction of the course, x], eased between points. */
const LINE = [
  [0, 100],
  [0.1, 62],
  [0.17, 138],
  [0.24, 62],
  [0.35, 100],
  [0.49, 48],
  [0.66, 180],
  [0.8, 140],
  [1, 134],
]

function lineX(p: number) {
  const i = Math.max(
    1,
    LINE.findIndex(([at]) => at >= p),
  )
  const [from, x0] = LINE[i - 1]
  const [to, x1] = LINE[i]
  return x0 + (x1 - x0) * ease((p - from) / (to - from))
}

interface CourseProps {
  /** The ball has drawn level with this many scoresheet sections */
  onReach: (sections: number) => void
  onScore: () => void
}

/**
 * Desktop: scrolling runs a football from under the scoresheet, past a few
 * obstacles, into a goal level with the end of the timeline. Drawn from above,
 * like a tactics board.
 */
export default function Course({ onReach, onScore }: CourseProps) {
  const columnRef = useRef<HTMLDivElement>(null)
  const pitchRef = useRef<HTMLDivElement>(null)
  const ballRef = useRef<SVGGElement>(null)
  const shadowRef = useRef<SVGEllipseElement>(null)
  const defenderRef = useRef<SVGGElement>(null)
  const keeperRef = useRef<SVGGElement>(null)
  const [length, setLength] = useState(0)
  const [scored, setScored] = useState(false)

  // The course is as long as the timeline, including any open row.
  useEffect(() => {
    const column = columnRef.current
    const grid = document.querySelector(".yg")
    if (!column || !grid) return
    const measure = () => {
      const run = column.offsetWidth ? measureRun(column) : null
      setLength(run ? Math.max(0, Math.round(run.end - run.start)) : 0)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(grid)
    ro.observe(column)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const column = columnRef.current
    const pitch = pitchRef.current
    const sheet = document.querySelector(".tape")
    if (!length || !column || !pitch || !sheet) return
    const travel = length - NET_REST
    const rows = [...document.querySelectorAll<HTMLElement>("[data-tape]")]

    const render = (progress: number) => {
      const top = pitch.getBoundingClientRect().top
      const edge = sheet.getBoundingClientRect().bottom - top
      // never let the scoresheet cover the ball as it prints its lines
      const p = Math.min(1, Math.max(progress, (edge + 22) / travel))
      const x = lineX(p)
      const y = p * travel
      const hop = Math.sin((Math.max(0, 1 - Math.abs(p - HURDLE) / 0.055) * Math.PI) / 2)
      const dive = ease((p - 0.84) / 0.11)
      const roll = ((x + y) / 11) * (180 / Math.PI)

      ballRef.current?.setAttribute(
        "transform",
        `translate(${x} ${y}) scale(${1 + hop * 0.5}) rotate(${roll})`,
      )
      shadowRef.current?.setAttribute("transform", `translate(${x + hop * 12} ${y + hop * 14})`)
      shadowRef.current?.setAttribute("opacity", String(hop * 0.18))
      defenderRef.current?.setAttribute(
        "transform",
        `translate(${178 - 76 * ease((p - 0.39) / 0.1)} ${DEFENDER * travel})`,
      )
      keeperRef.current?.setAttribute(
        "transform",
        `translate(${100 - 34 * dive} ${length - 46}) rotate(${-14 * dive})`,
      )
      // what the ball has passed slips away under the scoresheet
      pitch.style.setProperty("--passed", `${edge}px`)

      const reached = rows
        .filter((row) => row.getBoundingClientRect().top + ROW_MIDDLE <= top + y)
        .map((row) => tapeOrder.indexOf(row.dataset.tape as TapeSection))
      onReach(Math.max(-1, ...reached) + 1)
      setScored(p > 0.985)
      if (p > 0.985) onScore()
    }

    const follower = followScroll(() => measureRun(column)?.progress ?? 0, render)
    const ro = new ResizeObserver(follower.wake)
    ro.observe(sheet)
    return () => {
      ro.disconnect()
      follower.stop()
    }
  }, [length, onReach, onScore])

  const at = (fraction: number) => fraction * (length - NET_REST)
  const goalLine = length - 30
  const trail = Array.from({ length: 161 }, (_, i) => {
    const p = i / 160
    return `${i ? "L" : "M"}${lineX(p).toFixed(1)} ${at(p).toFixed(1)}`
  }).join("")

  return (
    <div ref={columnRef} className="course" aria-hidden="true">
      {length > 0 && (
        <div ref={pitchRef} className="course-pitch" style={{ top: SHEET_OFFSET }}>
          <svg className="course-scene" width={WIDTH} height={length}>
            <path d={trail} className="course-trail" />
            <g className="pitch-lines">
              <path
                d={`M4 ${goalLine}v-88H196v88M28 ${goalLine}v-36H172v36M72 ${goalLine - 88}a34 26 0 0 1 56 0M0 ${goalLine}H200`}
              />
            </g>
            {CONES.map((c) => (
              <g key={c} transform={`translate(100 ${at(c)})`}>
                <circle r="8" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.6" />
                <circle r="3" fill="var(--ink)" />
              </g>
            ))}
            <path
              d={`M66 ${at(HURDLE)}h68m-68-6v12m68-12v12`}
              fill="none"
              stroke="var(--ink)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <g ref={defenderRef}>
              <Shirt number={6} />
            </g>
            {[2, 4, 5, 3].map((number, i) => (
              <g key={number} transform={`translate(${40 + i * 30} ${at(WALL)})`}>
                <Shirt number={number} />
              </g>
            ))}
            <g className={cn("course-net", scored && "is-hit")}>
              <path
                className="pitch-lines"
                d={`M52 ${goalLine}${"v28m12-28".repeat(9)}M40 ${goalLine + 10}h120m-120 9h120`}
              />
              <path
                d={`M40 ${goalLine}v28h120v-28`}
                fill="none"
                stroke="var(--fg)"
                strokeWidth="2"
              />
            </g>
            <g ref={keeperRef}>
              <Shirt number={1} fill="var(--ink)" />
            </g>
          </svg>
          {/* on its own layer, so the fade under the scoresheet never clips the ball */}
          <svg className="course-ball" width={WIDTH} height={length}>
            <ellipse ref={shadowRef} rx="10" ry="7" fill="var(--fg)" opacity="0" />
            <g ref={ballRef}>
              <Ball />
            </g>
          </svg>
          <p className={cn("course-cheer", scored && "is-on")}>
            Goal!
            <small>You&apos;ve won a penalty</small>
          </p>
        </div>
      )}
    </div>
  )
}
