import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ShieldAlert, Sparkles, Utensils, X } from 'lucide-react'
import { NUTRIENTS } from '../../data/bodySignalsData'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { filterFoodSources } from '../../utils/bodySignalsFilters'
import { ORGANIC_EASE } from '../animations/motionTokens'

export function NutrientDetailModal({
  nutrientId,
  activeFilters,
  onClearFilters,
  onJumpToBodyArea,
  onClose,
}) {
  const prefersReduced = useReducedMotionPreference()
  const nutrient = nutrientId ? NUTRIENTS[nutrientId] : null

  useEffect(() => {
    if (!nutrient) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [nutrient, onClose])

  if (!nutrient) return null

  const filteredSources = filterFoodSources(nutrient.foodSources, activeFilters)

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="nutrient-modal-title"
        className="fixed inset-0 z-50 flex items-end justify-center bg-night/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      >
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0"
        />

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: 14 }}
          transition={{ duration: 0.24, ease: ORGANIC_EASE }}
          className="relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-clinical-white/15 bg-forest-night p-5 text-clinical-white sm:rounded-3xl sm:p-7 space-y-5"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-clinical-white/12 pb-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
                Nutrient Deep Dive
              </span>
              <h2
                id="nutrient-modal-title"
                className="mt-1 font-display text-2xl font-medium text-clinical-white sm:text-3xl"
              >
                {nutrient.name}
              </h2>
              <p className="mt-1 text-xs text-clinical-white/65">
                {nutrient.shortRole}
              </p>
            </div>

            <button
              type="button"
              aria-label="Close nutrient details"
              onClick={onClose}
              className="nc-focus-ring-dark inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-clinical-white/18 bg-dark-surface text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Main Function */}
          <div className="space-y-1.5">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-lime">
              Main Function
            </h3>
            <p className="text-sm leading-relaxed text-clinical-white/84">
              {nutrient.mainFunction}
            </p>
          </div>

          {/* Body Systems Supported */}
          <div className="space-y-2">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-lime">
              Body Systems Supported
            </h3>
            <div className="flex flex-wrap gap-2">
              {nutrient.bodySystems.map((sys) => (
                <button
                  key={sys.id}
                  type="button"
                  onClick={() => {
                    onJumpToBodyArea(sys.id)
                    onClose()
                  }}
                  className="nc-focus-ring-dark inline-flex min-h-[38px] items-center rounded-full border border-clinical-white/16 bg-dark-surface px-3 py-1.5 text-xs text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
                >
                  {sys.label} →
                </button>
              ))}
            </div>
          </div>

          {/* Common Food Sources */}
          <div className="space-y-2.5">
            <h3 className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-lime">
              <Utensils className="h-3.5 w-3.5" />
              <span>Common Food Sources</span>
            </h3>
            {filteredSources.length > 0 ? (
              <div className="space-y-2">
                {filteredSources.map((food) => (
                  <div
                    key={food.name}
                    className="rounded-2xl border border-clinical-white/10 bg-dark-surface/75 p-3"
                  >
                    <span className="block text-sm font-medium text-clinical-white">
                      {food.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-clinical-white/68">
                      {food.note}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/70 p-3.5 text-xs text-clinical-white/75 space-y-2">
                <p>No food sources for {nutrient.name} match all active filters.</p>
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="nc-focus-ring-dark inline-flex min-h-[34px] items-center rounded-full border border-lime/50 px-3 font-mono text-[11px] text-lime cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>

          {/* Food Combinations */}
          <div className="space-y-2 rounded-2xl border border-clinical-white/12 bg-leaf/20 p-4">
            <h3 className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-lime">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Helpful Food Combinations</span>
            </h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-clinical-white/82">
              {nutrient.foodCombinations.map((combo) => (
                <li key={combo}>• {combo}</li>
              ))}
            </ul>
          </div>

          {/* General Info on Inadequate Intake */}
          <div className="space-y-1.5">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-turmeric">
              About Inadequate Intake (Educational)
            </h3>
            <p className="text-xs leading-relaxed text-clinical-white/78">
              {nutrient.inadequateIntakeInfo}
            </p>
          </div>

          {/* Safety Notes */}
          <div className="rounded-2xl border border-turmeric/40 bg-turmeric/10 p-4 text-xs leading-relaxed text-clinical-white/85">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-turmeric" />
              <div>
                <span className="block font-mono text-[11px] uppercase tracking-wider text-turmeric">
                  Important Safety Note
                </span>
                <p className="mt-1">{nutrient.safetyNotes}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
