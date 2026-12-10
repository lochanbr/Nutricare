import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeftRight, Check, X } from 'lucide-react'
import { MEAL_IMAGES } from '../../data/mealImages'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { formatIllustrativeMealCost } from '../../utils/globalFormatting'
import { calculateSwapDiff } from '../../utils/mealNutritionCalculations'
import { ORGANIC_EASE } from '../animations/motionTokens'

function formatDiff(val, unit = '') {
  if (val === 0) return `0${unit}`
  return val > 0 ? `+${val}${unit}` : `${val}${unit}`
}

export function MealSwapModal({
  swapContext,
  alternatives,
  onConfirmSwap,
  onClose,
}) {
  const prefersReduced = useReducedMotionPreference()
  const { countryContext } = useGlobalUser()
  const [selectedReplacementId, setSelectedReplacementId] = useState(null)

  useEffect(() => {
    if (!swapContext) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [swapContext, onClose])

  if (!swapContext) return null

  const { day, slotLabel, originalMeal } = swapContext
  const activeCandidate =
    alternatives.find((a) => a.meal.id === selectedReplacementId)?.meal ||
    alternatives[0]?.meal ||
    null

  const diff = activeCandidate
    ? calculateSwapDiff(originalMeal, activeCandidate)
    : null

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="swap-modal-title"
        className="fixed inset-0 z-50 flex items-end justify-center bg-night/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      >
        <div aria-hidden="true" onClick={onClose} className="fixed inset-0" />

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: 14 }}
          transition={{ duration: 0.24, ease: ORGANIC_EASE }}
          className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-clinical-white/15 bg-forest-night p-5 text-clinical-white sm:rounded-3xl sm:p-7 space-y-5"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-clinical-white/12 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-lime">
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>Smart Food Swap · {day} {slotLabel}</span>
              </span>
              <h2
                id="swap-modal-title"
                className="mt-1 font-display text-2xl font-medium text-clinical-white"
              >
                Replace {originalMeal.name}
              </h2>
              <p className="mt-1 font-mono text-xs text-clinical-white/70">
                Original: {originalMeal.calories} kcal · {originalMeal.protein}g P · {originalMeal.carbs}g C · {originalMeal.fat}g F · {formatIllustrativeMealCost(originalMeal, countryContext.countryCode)}
              </p>
            </div>

            <button
              type="button"
              aria-label="Close swap modal"
              onClick={onClose}
              className="nc-focus-ring-dark inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-clinical-white/18 bg-dark-surface text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {alternatives.length > 0 ? (
            <>
              <div className="space-y-2.5">
                {alternatives.map(({ meal, matchesAllPreferences }) => {
                  const isSelected = activeCandidate?.id === meal.id
                  const img = MEAL_IMAGES[meal.imageKey] || MEAL_IMAGES.balanced_thali
                  const itemDiff = calculateSwapDiff(originalMeal, meal)

                  return (
                    <button
                      key={meal.id}
                      type="button"
                      onClick={() => setSelectedReplacementId(meal.id)}
                      className={`nc-focus-ring-dark flex w-full items-center gap-3.5 rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-lime bg-leaf/40'
                          : 'border-clinical-white/14 bg-dark-surface/75 hover:border-lime/45'
                      }`}
                    >
                      <img
                        src={img.src}
                        alt={meal.name}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover border border-clinical-white/12"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-medium text-clinical-white">
                            {meal.name}
                          </span>
                          <span className="rounded-full bg-forest-night/75 px-2 py-0.5 font-mono text-[10px] text-lime">
                            {meal.cuisineLabel || meal.globalCuisine || meal.cuisine}
                          </span>
                          {!matchesAllPreferences && (
                            <span className="rounded-full bg-clinical-white/10 px-2 py-0.5 font-mono text-[10px] text-clinical-white/70">
                              Broader safe match
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-clinical-white/70">
                          {meal.calories} kcal ({formatDiff(itemDiff.calories, ' kcal')}) · Protein {meal.protein}g ({formatDiff(itemDiff.protein, 'g')}) · {meal.prepTimeMinutes} min
                        </p>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? 'border-lime bg-lime text-forest-night'
                            : 'border-clinical-white/25'
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Comparison Diff Preview before confirming */}
              {activeCandidate && diff && (
                <div className="rounded-2xl border border-lime/30 bg-dark-surface p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="uppercase tracking-wider text-lime">
                      Nutritional Difference Before Confirming
                    </span>
                    <span className="text-clinical-white/75">
                      {originalMeal.calories} kcal → {activeCandidate.calories} kcal
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-xs">
                    <div>
                      <span className="block text-[10px] text-clinical-white/55">Calories</span>
                      <span className="text-lime">{formatDiff(diff.calories, ' kcal')}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-clinical-white/55">Protein diff</span>
                      <span className="text-clinical-white">{formatDiff(diff.protein, 'g')}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-clinical-white/55">Carbs diff</span>
                      <span className="text-clinical-white">{formatDiff(diff.carbs, 'g')}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-clinical-white/55">Fat diff</span>
                      <span className="text-clinical-white">{formatDiff(diff.fat, 'g')}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-clinical-white/55">Fibre diff</span>
                      <span className="text-clinical-white">{formatDiff(diff.fibre, 'g')}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="nc-focus-ring-dark min-h-[46px] rounded-full border border-clinical-white/20 px-5 py-2.5 text-sm font-medium text-clinical-white hover:border-clinical-white/40 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!activeCandidate}
                  onClick={() => activeCandidate && onConfirmSwap(activeCandidate)}
                  className="nc-focus-ring-dark min-h-[46px] rounded-full bg-lime px-6 py-2.5 text-sm font-semibold text-forest-night hover:bg-clinical-white transition-colors cursor-pointer"
                >
                  Confirm Replacement
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface p-5 text-sm text-clinical-white/75">
              No other meals in this category match your current dietary, religious, or allergy restrictions.
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
