import { useEffect, useRef, useState } from "react"
import { Ball } from "@/components/football/Pieces"
import { followScroll, measureBar } from "@/lib/course"
import { cn } from "@/lib/utils"

const BALL_SCALE = 0.7
const START_X = 9

interface YearPitchProps {
  /** Where each year line sits along the bar, in percent */
  years: number[]
  /** Where "Now" sits, in percent: the goal stands here */
  now: number
  onScore: () => void
}

/**
 * Phones: the pinned year bar is the pitch. Scrolling the timeline rolls a ball
 * along the years, hopping a cone at each one, into a goal at "Now".
 */
export default function YearPitch({ years, now, onScore }: YearPitchProps) {
  const ref = useRef<HTMLDivElement>(null)
  const ballRef = useRef<SVGGElement>(null)
  const [width, setWidth] = useState(0)
  const [scored, setScored] = useState(false)

  const goal = (now / 100) * width
  const cones = years.map((y) => (y / 100) * width).filter((x) => x > 12 && x < goal - 14)
  const conesKey = cones.join()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const grid = ref.current?.closest(".yg")
    if (!width || !grid) return
    const hurdles = conesKey ? conesKey.split(",").map(Number) : []

    const follower = followScroll(
      () => measureBar(grid),
      (p) => {
        const x = START_X + (goal + 10 - START_X) * p
        const hop = Math.max(0, ...hurdles.map((c) => 1 - ((x - c) / 17) ** 2)) * 13
        const roll = (x / (11 * BALL_SCALE)) * (180 / Math.PI)
        ballRef.current?.setAttribute(
          "transform",
          `translate(${x} ${16 - hop}) scale(${BALL_SCALE}) rotate(${roll})`,
        )
        setScored(p > 0.985)
        if (p > 0.985) onScore()
      },
    )
    const ro = new ResizeObserver(follower.wake)
    ro.observe(grid)
    return () => {
      ro.disconnect()
      follower.stop()
    }
  }, [width, goal, conesKey, onScore])

  return (
    <div ref={ref} className="year-pitch">
      {width > 0 && (
        <svg width={width} height="26">
          <path className="pitch-lines" d={`M0 24.5H${width}`} />
          {cones.map((x) => (
            <path key={x} d={`M${x - 4} 24 ${x} 16l4 8Z`} fill="var(--ink)" />
          ))}
          <path
            className="pitch-lines"
            d={`M${goal + 6} 2v22m6-20v20m6-16v16M${goal} 9h17m-17 7h20`}
          />
          <path
            d={`M${goal} 24V2h13l8 22`}
            fill="none"
            stroke="var(--fg)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <g ref={ballRef}>
            <Ball />
          </g>
          <text
            className={cn("year-pitch-cheer", scored && "is-on")}
            x={goal - 8}
            y="17"
            textAnchor="end"
          >
            Goal!
          </text>
        </svg>
      )}
    </div>
  )
}
