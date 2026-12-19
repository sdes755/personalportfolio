import type { Transition } from "motion/react"

/** One spring for the whole site: quick, no bounce. */
export const spring: Transition = { type: "spring", stiffness: 420, damping: 38, mass: 0.8 }
