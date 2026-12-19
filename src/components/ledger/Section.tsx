import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface SectionProps {
  label: ReactNode
  id: string
  children: ReactNode
  /** Draw the accounting "totals" double rule above this section */
  totals?: boolean
  /** A main heading (serif, large) rather than a small margin label */
  major?: boolean
  /** Label set in the body sans, like the name in the hero */
  plain?: boolean
}

export default function Section({ label, id, children, totals, major, plain }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`section-${id}`}
      className={cn("ledger-section", totals && "is-totals")}
    >
      <h2 id={`section-${id}`} className={cn("ledger-label", major && "is-major", plain && "is-plain")}>
        {label}
        {major && <span className="is-ink">.</span>}
      </h2>
      <div className="ledger-body">{children}</div>
    </section>
  )
}
