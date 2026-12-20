import { useCallback, useEffect, useState } from "react"
import Hero from "@/components/ledger/Hero"
import Section from "@/components/ledger/Section"
import YearGrid from "@/components/ledger/YearGrid"
import Tape from "@/components/ledger/Tape"
import Torch from "@/components/ledger/Torch"
import ThemeToggle from "@/components/ledger/ThemeToggle"
import Course from "@/components/football/Course"
import Penalty, { type PenaltyScore } from "@/components/football/Penalty"
import Contact from "@/components/sections/Contact"
import { profile, socials } from "@/data/profile"

const buildDate = new Date(__BUILD_DATE__)
const inAuckland = (d: Date, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-NZ", { ...opts, timeZone: "Pacific/Auckland" }).format(d)
const revision = `v${inAuckland(buildDate, { year: "numeric" })}.${inAuckland(buildDate, { month: "2-digit" })}`
const reconciled = new Intl.DateTimeFormat("en-NZ", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Pacific/Auckland",
}).format(buildDate)

// Launching for 2027; from then on it follows the current year.
const copyrightYear = Math.max(2027, Number(inAuckland(new Date(), { year: "numeric" })))

export default function PortfolioPage() {
  const [openId, setOpenId] = useState<string | null>(null)
  const [wonPenalty, setWonPenalty] = useState(false)
  const [penalties, setPenalties] = useState<PenaltyScore>({ goals: 0, shots: 0 })
  const [reached, setReached] = useState(0)
  const reach = useCallback((n: number) => setReached((prev) => Math.max(prev, n)), [])
  const winPenalty = useCallback(() => setWonPenalty(true), [])

  // The browser looks for #contact etc. before React has drawn the page, so
  // jump to the linked section ourselves once it exists and the fonts are in.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id) return
    document.fonts.ready.then(() => document.getElementById(id)?.scrollIntoView())
  }, [])

  return (
    <div className="page">
      <Torch />
      <ThemeToggle />
      <div className="layout">
        <main>
          <Hero />

          <Section id="timeline" label="Timeline" totals major>
            <YearGrid openId={openId} onOpenChange={setOpenId} onScore={winPenalty} />
            <Penalty
              won={wonPenalty}
              score={penalties}
              onShot={(goal) =>
                setPenalties((p) => ({ goals: p.goals + (goal ? 1 : 0), shots: p.shots + 1 }))
              }
            />
          </Section>

          <Section id="contact" label="Contact" totals major>
            <Contact />
          </Section>

          <Section id="elsewhere" label="Elsewhere" plain>
            <ul className="elsewhere link-draw">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target={s.external ? "_blank" : undefined}
                    rel={s.external ? "noopener noreferrer" : undefined}
                  >
                    {s.label}
                    {s.external && (
                      <span className="arrow" aria-hidden="true">
                        {" "}
                        ↗
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        </main>
        <Course onReach={reach} onScore={winPenalty} />
        <Tape reached={reached} penalties={penalties} />
      </div>
      <footer className="colophon num">
        <span>
          © {copyrightYear} {profile.name}. All rights reserved.
        </span>
        <span>
          Statement {revision} · last reconciled {reconciled}
        </span>
      </footer>
    </div>
  )
}
