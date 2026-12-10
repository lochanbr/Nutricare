import { useReducedMotion } from 'framer-motion'

/**
 * Wraps Framer Motion's prefers-reduced-motion hook for consistent usage.
 */
export function useReducedMotionPreference() {
  return Boolean(useReducedMotion())
}
