import type { CSSProperties } from "react"
import { profile } from "@/data/profile"
import { Button } from "@/components/ui/button"
import CopyEmailButton from "@/components/ledger/CopyEmailButton"

export default function Hero() {
  return (
    <header className="hero" id="home">
      <p className="hero-id enter" style={{ "--i": 0 } as CSSProperties}>
        <span className="hero-name">{profile.name}</span>
        <span className="hero-role">
          {profile.role} <span className="hero-at">@</span> {profile.employer}
        </span>
        <span className="hero-place">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2.5 7.2 8 2.5l5.5 4.7M4 6v7.5h3V10h2v3.5h3V6" />
          </svg>
          {profile.location}
        </span>
      </p>

      <h1 className="thesis enter" style={{ "--i": 1 } as CSSProperties}>
        I write software
        <br /> that has to <span className="is-ink ink-mark">
          add up.
          <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 6 C 22 3, 48 8, 70 5 S 92 3, 98 4" pathLength={1} />
          </svg>
        </span>
      </h1>

      <p className="intro enter" style={{ "--i": 2 } as CSSProperties}>
        I studied Software Engineering and Finance at the University of Auckland, and now build
        healthcare software at Orion Health. Next, I&apos;m aiming for big tech and quant, where
        the systems are large and the numbers really have to add up.
      </p>
      <p className="intro is-muted enter" style={{ "--i": 3 } as CSSProperties}>
        Outside work I play and watch football.
      </p>

      <div className="hero-actions enter" style={{ "--i": 4 } as CSSProperties}>
        <CopyEmailButton />
        <Button variant="accent" asChild>
          <a href={profile.resume} target="_blank" rel="noopener noreferrer">
            Résumé <span className="arrow" aria-hidden="true">↗</span>
          </a>
        </Button>
      </div>
    </header>
  )
}
