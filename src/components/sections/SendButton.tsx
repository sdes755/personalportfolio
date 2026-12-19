import { AnimatePresence, MotionConfig, motion } from "motion/react"

export type SendPhase = "idle" | "flying" | "sent" | "error"

function Plane() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21.5 2.5 2.8 10.1l7.1 2.9 2.9 7.1 8.7-17.6Z" />
      <path d="m9.9 13 11.6-10.5" />
    </svg>
  )
}

const ease = [0.2, 0.8, 0.2, 1] as const
const TRAIL = "M8 72 C 40 70, 80 52, 150 6"

/**
 * Send button that launches a paper plane: it crouches back for a beat, then
 * banks up and to the right along a dotted trail and fades out of sight. When
 * the message lands the label turns to "Sent" with a tick drawn in; on an
 * error a fresh plane drops back into place.
 */
export default function SendButton({ phase }: { phase: SendPhase }) {
  const label =
    phase === "flying"
      ? "Sending"
      : phase === "sent"
        ? "Sent"
        : phase === "error"
          ? "Try again"
          : "Send"

  // The flight only ever plays in answer to a click and lasts under a second,
  // so it runs even with Reduce Motion on (the rest of the site still tones down).
  return (
    <MotionConfig reducedMotion="never">
      <motion.button
        type="submit"
        className="send-btn"
        disabled={phase === "flying" || phase === "sent"}
        data-phase={phase}
        animate={phase === "error" ? { x: [0, -6, 6, -4, 4, -2, 0] } : { x: 0 }}
        transition={{ duration: 0.45, ease: "easeInOut" }}
      >
        <span className="send-icon" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            {phase === "sent" ? (
              <motion.svg
                key="tick"
                viewBox="0 0 24 24"
                className="send-tick"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease }}
              >
                <motion.path
                  d="M5 12.5 10 17 19 7.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, ease, delay: 0.05 }}
                />
              </motion.svg>
            ) : phase === "flying" ? (
              <motion.span key="flight" className="send-flight">
                <motion.svg
                  className="send-trail"
                  viewBox="0 0 160 80"
                  initial={{ opacity: 0.9 }}
                  animate={{ opacity: [0.9, 0.9, 0] }}
                  transition={{ duration: 1.15, times: [0, 0.6, 1] }}
                >
                  {/* a solid stroke drawn along the path reveals the dotted trail */}
                  <mask id="send-trail-mask" maskUnits="userSpaceOnUse">
                    <motion.path
                      d={TRAIL}
                      stroke="#fff"
                      strokeWidth={6}
                      fill="none"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.95, ease: "easeInOut" }}
                    />
                  </mask>
                  <path d={TRAIL} mask="url(#send-trail-mask)" />
                </motion.svg>
                <motion.span
                  className="send-plane"
                  initial={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                  animate={{
                    x: [0, -3, 40, 140],
                    y: [0, 2, -14, -66],
                    rotate: [0, -8, -4, 10],
                    scale: [1, 0.92, 0.95, 0.55],
                    opacity: [1, 1, 1, 0],
                  }}
                  transition={{
                    duration: 0.95,
                    times: [0, 0.18, 0.5, 1],
                    ease: "easeInOut",
                  }}
                >
                  <Plane />
                </motion.span>
              </motion.span>
            ) : (
              <motion.span
                key="plane"
                className="send-plane"
                initial={{ opacity: 0, y: -10, rotate: -12 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 26 }}
              >
                <Plane />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        <span className="send-label">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={label}
              initial={{ opacity: 0, y: 8, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(2px)" }}
              transition={{ duration: 0.22, ease }}
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.button>
    </MotionConfig>
  )
}
