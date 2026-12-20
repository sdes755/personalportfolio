import { useEffect, useRef, useState } from "react"
import { Ball, Shirt } from "@/components/football/Pieces"
import { cn } from "@/lib/utils"

export interface PenaltyScore {
  goals: number
  shots: number
}

type Side = -1 | 0 | 1
const SIDES: { side: Side; name: string }[] = [
  { side: -1, name: "left" },
  { side: 0, name: "middle" },
  { side: 1, name: "right" },
]

const SHOT_MS = 520
const RESET_MS = 1100

interface PenaltyProps {
  /** Unlocked once the ball has reached the goal at the end of the timeline */
  won: boolean
  score: PenaltyScore
  onShot: (goal: boolean) => void
}

/** The reward for reaching the end of the timeline: pick a side and shoot. */
export default function Penalty({ won, score, onShot }: PenaltyProps) {
  const [shot, setShot] = useState<{ aim: Side; dive: Side } | null>(null)
  const [result, setResult] = useState<"Goal!" | "Saved!" | null>(null)
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  function shoot(aim: Side) {
    if (shot || !won) return
    const dive = SIDES[Math.floor(Math.random() * SIDES.length)].side
    setShot({ aim, dive })
    timer.current = window.setTimeout(() => {
      setResult(dive === aim ? "Saved!" : "Goal!")
      onShot(dive !== aim)
      timer.current = window.setTimeout(() => setShot(null), RESET_MS)
    }, SHOT_MS)
  }

  const ball = shot
    ? `translate(${160 + shot.aim * 84}px, ${shot.aim ? 42 : 34}px) scale(0.9) rotate(${540 * (shot.aim || 1)}deg)`
    : "translate(160px, 146px) scale(1.35)"
  const keeper = shot
    ? `translate(${160 + shot.dive * 78}px, ${shot.dive ? 50 : 42}px) rotate(${shot.dive * 62}deg)`
    : "translate(160px, 72px)"

  const message = !won
    ? "Get the ball into the goal to win a penalty"
    : result
      ? `${result} ${score.goals} from ${score.shots}`
      : "You've won a penalty. Pick your spot"

  return (
    <div className={cn("penalty", won && "is-won", shot && "is-shooting")}>
      <div className="penalty-goal">
        <svg viewBox="0 0 320 164" aria-hidden="true">
          <path
            className="pitch-lines"
            d={`M52 12${"v84m18-84".repeat(13)}M40 26h240m-240 14h240m-240 14h240m-240 14h240m-240 14h240`}
          />
          <path
            d="M40 96V12h240v84"
            fill="none"
            stroke="var(--fg)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path className="pitch-lines" d="M0 96.5h320" />
          <g className="penalty-move" style={{ transform: keeper }}>
            <g transform="scale(2)">
              <Shirt number={1} fill="var(--ink)" />
            </g>
          </g>
          <g className="penalty-move" style={{ transform: ball }}>
            <Ball />
          </g>
        </svg>
        <div className="penalty-aims" role="group" aria-label="Take a penalty">
          {SIDES.map(({ side, name }) => (
            <button
              key={name}
              type="button"
              disabled={!won}
              aria-label={`Shoot ${name}`}
              onClick={() => shoot(side)}
            />
          ))}
        </div>
      </div>
      <p className="penalty-say" role="status">
        {message}
      </p>
    </div>
  )
}
