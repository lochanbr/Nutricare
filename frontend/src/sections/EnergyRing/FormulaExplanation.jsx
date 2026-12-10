import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { ORGANIC_EASE } from '../../components/animations/motionTokens'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'

export function FormulaExplanation({
  multiplier,
  title = 'How did we calculate this?',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const prefersReduced = useReducedMotionPreference()

  return (
    <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/60">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="nc-formula-explanation"
        onClick={() => setIsOpen((prev) => !prev)}
        className="nc-focus-ring-dark flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-left cursor-pointer"
      >
        <div>
          <span className="block font-display text-base font-medium text-clinical-white">
            {title}
          </span>
          <span className="block font-mono text-[11px] text-clinical-white/55">
            Mifflin-St Jeor equation · Activity multipliers · Goal ranges
          </span>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-lime transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id="nc-formula-explanation"
            initial={prefersReduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: ORGANIC_EASE }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-clinical-white/10 px-5 py-4 text-xs leading-relaxed text-clinical-white/75">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-lime">
                    1. Resting Energy (BMR)
                  </h4>
                  <p className="mt-1">
                    Basal Metabolic Rate is the energy your body uses just to stay alive at complete rest—breathing, circulating blood, and keeping organs working.
                  </p>
                </div>

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-lime">
                    2. Total Daily Energy (TDEE)
                  </h4>
                  <p className="mt-1">
                    Total Daily Energy Expenditure multiplies your BMR by your activity level ({multiplier ? `${multiplier}×` : '1.2×–1.9×'}) to reflect walking, work, and exercise.
                  </p>
                </div>

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-lime">
                    3. Goal Adjustments
                  </h4>
                  <p className="mt-1">
                    Maintenance stays near your TDEE. Weight loss applies a conservative 300–500 kcal/day estimate below TDEE; weight gain adds a gentle 200–300 kcal/day surplus.
                  </p>
                </div>

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-lime">
                    4. Why Needs Vary
                  </h4>
                  <p className="mt-1">
                    Muscle mass, sleep, stress, genetics, hormones, and day-to-day movement all shift real energy burn, so equations provide a starting range rather than an exact target.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-clinical-white/10 bg-night/60 p-3.5 font-mono text-[11px] text-clinical-white/80 space-y-1">
                <p className="text-lime/90 uppercase tracking-wider text-[10px]">
                  Equations used (Mifflin-St Jeor)
                </p>
                <p>Female ref: BMR = (10 × kg) + (6.25 × cm) − (5 × age) − 161</p>
                <p>Male ref: BMR = (10 × kg) + (6.25 × cm) − (5 × age) + 5</p>
                <p>Average of both: (Female BMR + Male BMR) ÷ 2</p>
                <p>TDEE = BMR × Activity Multiplier</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
