import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeftRight, Check, X } from 'lucide-react'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'

export function ExerciseSwapModal({
  swapContext,
  substitutions,
  onConfirmSwap,
  onClose,
}) {
  const prefersReduced = useReducedMotionPreference()
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    if (!swapContext) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [swapContext, onClose])

  if (!swapContext) return null

  const { originalExercise, contextLabel } = swapContext
  const activeCandidate =
    substitutions.find((s) => s.exercise.id === selectedId)?.exercise ||
    substitutions[0]?.exercise ||
    null

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="exercise-swap-title"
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
          <div className="flex items-start justify-between gap-4 border-b border-clinical-white/12 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-lime">
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>Exercise Substitution · {contextLabel || 'Routine'}</span>
              </span>
              <h2
                id="exercise-swap-title"
                className="mt-1 font-display text-2xl font-medium text-clinical-white"
              >
                Substitute {originalExercise.name}
              </h2>
              <p className="mt-1 font-mono text-xs text-clinical-white/70">
                Original: {originalExercise.primaryMuscles.join(', ')} · {originalExercise.difficulty} · {originalExercise.sets}×{originalExercise.reps}
              </p>
            </div>

            <button
              type="button"
              aria-label="Close substitution modal"
              onClick={onClose}
              className="nc-focus-ring-dark inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-clinical-white/18 bg-dark-surface text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {substitutions.length > 0 ? (
            <>
              <div className="space-y-2.5">
                {substitutions.map(({ exercise, reason }) => {
                  const isSelected = activeCandidate?.id === exercise.id
                  return (
                    <button
                      key={exercise.id}
                      type="button"
                      onClick={() => setSelectedId(exercise.id)}
                      className={`nc-focus-ring-dark flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-lime bg-leaf/40'
                          : 'border-clinical-white/14 bg-dark-surface/75 hover:border-lime/45'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-medium text-clinical-white">
                            {exercise.name}
                          </span>
                          <span className="rounded-full bg-forest-night px-2 py-0.5 font-mono text-[10px] uppercase text-lime">
                            {exercise.difficulty}
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-clinical-white/70">
                          {reason} · Equipment: {exercise.equipmentRequired.join(', ').replace(/_/g, ' ')}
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

              {activeCandidate && (
                <div className="rounded-2xl border border-lime/30 bg-dark-surface p-4 space-y-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-lime">
                    Substitution Comparison Before Confirming
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 font-mono text-xs">
                    <div>
                      <span className="block text-[10px] text-clinical-white/55">Equipment</span>
                      <span className="text-clinical-white">
                        {originalExercise.equipmentRequired.join(', ').replace(/_/g, ' ')} →{' '}
                        <strong className="text-lime">
                          {activeCandidate.equipmentRequired.join(', ').replace(/_/g, ' ')}
                        </strong>
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-clinical-white/55">Level</span>
                      <span className="text-clinical-white">
                        {originalExercise.difficulty} →{' '}
                        <strong className="text-lime">{activeCandidate.difficulty}</strong>
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-clinical-white/55">Volume &amp; Rest</span>
                      <span className="text-clinical-white">
                        {activeCandidate.sets}×{activeCandidate.reps} ({activeCandidate.restSeconds}s rest)
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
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
                  Confirm Substitution
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface p-5 text-sm text-clinical-white/75">
              No compatible same-pattern exercises match your current equipment or level filters. Try adding an extra equipment category or selecting a custom alternative from the library.
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
