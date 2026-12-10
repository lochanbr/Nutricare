import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'

export function GoalChip({ label, selected, onClick }) {
  const prefersReduced = useReducedMotionPreference()

  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.18, ease: ORGANIC_EASE }}
      className={`nc-focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 cursor-pointer border ${
        selected
          ? 'bg-leaf text-clinical-white border-leaf'
          : 'bg-clinical-white/75 text-forest-night border-forest-night/14 hover:border-leaf/45 hover:bg-sage-mist/70'
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-flex h-4 w-4 items-center justify-center rounded-full transition-colors duration-200 ${
          selected ? 'bg-lime text-forest-night' : 'border border-forest-night/25 bg-transparent'
        }`}
      >
        {selected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
      </span>
      <span>{label}</span>
    </motion.button>
  )
}
