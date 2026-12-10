import { motion } from 'framer-motion'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE, THREAD_GREEN, THREAD_LIME } from './motionTokens'

/**
 * Continuous Green Thread — Hero Plate Segment.
 *
 * Geometry in 560x680 coordinate space:
 * - Plate circle is centered at (280, 280) with image radius ~216.
 * - Thread orbit radius is 244.
 * - Starts near 68deg (bottom-right, leaving a crisp ~38deg gap around the bottom-right/bottom),
 *   sweeps almost full circle counter-clockwise around the plate up to ~106deg (bottom-left of gap),
 *   then curves smoothly downward through the gap toward the next section.
 */
export function HeroPlateThread({ className = '' }) {
  const prefersReduced = useReducedMotionPreference()

  // Center (280, 280), R = 242
  // Start at ~60 deg (x = 280 + 242*cos(60) = 401, y = 280 + 242*sin(60) = 489.6)
  // Sweep counter-clockwise (large-arc=1, sweep=0) to ~102 deg (x = 280 + 242*cos(102) = 229.7, y = 280 + 242*sin(102) = 516.7)
  // Gap is between 60 deg and 102 deg (~42 deg opening at bottom).
  // From (229.7, 516.7) with tangent pointing down-right, transition via smooth cubic Bezier
  // exiting downward through the gap toward y=680 at x=280.
  const threadPath =
    'M 401 490 A 242 242 0 1 0 230 517 C 266 525 280 562 280 680'

  return (
    <svg
      viewBox="0 0 560 680"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Subtle outer echo arc for organic depth */}
      <circle
        cx="280"
        cy="280"
        r="256"
        stroke="rgba(31, 92, 63, 0.1)"
        strokeWidth="1"
        strokeDasharray="3 7"
      />

      {/* Main continuous green thread */}
      {prefersReduced ? (
        <path
          d={threadPath}
          stroke={THREAD_GREEN}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ) : (
        <motion.path
          d={threadPath}
          stroke={THREAD_GREEN}
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0.12, opacity: 0.7 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.4, delay: 0.15, ease: ORGANIC_EASE }}
        />
      )}

      {/* Subtle start-terminal accent near the open gap */}
      {prefersReduced ? (
        <circle
          cx="401"
          cy="490"
          r="4.5"
          fill={THREAD_LIME}
          stroke={THREAD_GREEN}
          strokeWidth="1.75"
        />
      ) : (
        <motion.circle
          cx="401"
          cy="490"
          r="4.5"
          fill={THREAD_LIME}
          stroke={THREAD_GREEN}
          strokeWidth="1.75"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.25, ease: ORGANIC_EASE }}
        />
      )}
    </svg>
  )
}

/**
 * Reusable handoff thread segment for downstream sections (Phase 2+ Energy Ring, etc.).
 * Demonstrates modular visual handoffs without forcing a single brittle global SVG.
 */
export function EnergyRingHandoffThread({ className = '' }) {
  const prefersReduced = useReducedMotionPreference()

  // Enters at top center (160, 0), arcs gently into an open Energy Ring preview
  const handoffPath =
    'M 160 0 C 160 54 240 62 240 132 A 80 80 0 1 1 128 60'

  return (
    <svg
      viewBox="0 0 320 240"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <circle
        cx="160"
        cy="132"
        r="80"
        stroke="rgba(183, 243, 74, 0.16)"
        strokeWidth="2"
      />
      {prefersReduced ? (
        <path
          d={handoffPath}
          stroke={THREAD_LIME}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ) : (
        <motion.path
          d={handoffPath}
          stroke={THREAD_LIME}
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 1.2, ease: ORGANIC_EASE }}
        />
      )}
      <circle cx="128" cy="60" r="4" fill={THREAD_LIME} />
    </svg>
  )
}
