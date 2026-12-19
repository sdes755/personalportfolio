import { month } from "./timeline"

/** One line on the scoresheet: who "scored" and the year, written like a match minute. */
export interface TapeLine {
  label: string
  value: string
  /** When it happened (month index), so the sheet stays in chronological order */
  at: number
}

/** Section id → the events it adds to the scoresheet as it scrolls into view. */
export type TapeSection = "work" | "intellimock" | "turing" | "clinic" | "education"

export const tape: Record<TapeSection, TapeLine[]> = {
  work: [
    { label: "Maths tutor", value: "2023'", at: month(2023, 2) },
    { label: "Aderant", value: "2024'", at: month(2024, 11) },
    { label: "Orion Health", value: "2025'", at: month(2025, 11) },
  ],
  turing: [{ label: "Best Project", value: "2025'", at: month(2025, 11) }],
  intellimock: [{ label: "Top in Course", value: "2025'", at: month(2025, 6) }],
  clinic: [{ label: "Clinic System", value: "2025'", at: month(2025, 1) }],
  education: [
    { label: "Dean's List", value: "2023'", at: month(2023, 11) },
    { label: "Dean's List", value: "2024'", at: month(2024, 11) },
    { label: "First Class", value: "2026'", at: month(2026, 11) },
  ],
}

export const tapeOrder: TapeSection[] = ["work", "turing", "intellimock", "clinic", "education"]
export const tapeTotal = { label: "Full time", value: "Sahan", at: Infinity }
