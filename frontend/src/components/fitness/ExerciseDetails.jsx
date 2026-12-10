import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, ArrowLeft, ShieldCheck, X } from 'lucide-react'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'
import { ExerciseDemonstration } from './ExerciseDemonstration'

export function ExerciseDetails({ exercise, onClose }) {
  const prefersReduced = useReducedMotionPreference()

  useEffect(() => {
    if (!exercise) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [exercise, onClose])

  if (!exercise) return null

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="exercise-detail-title"
        className="fixed inset-0 z-50 flex items-end justify-center bg-night/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      >
        <div aria-hidden="true" onClick={onClose} className="fixed inset-0" />

        <motion.article
          initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: 14 }}
          transition={{ duration: 0.24, ease: ORGANIC_EASE }}
          className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-forest-night/15 bg-paper p-5 text-forest-night sm:rounded-3xl sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-forest-night/15 bg-clinical-white px-3.5 py-2 text-xs font-medium text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>

            <button
              type="button"
              aria-label="Close exercise details"
              onClick={onClose}
              className="nc-focus-ring inline-flex h-11 w-11 items-center justify-center rounded-full border border-forest-night/15 bg-clinical-white text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <ExerciseDemonstration exercise={exercise} />

          <div className="space-y-2 border-b border-forest-night/12 pb-4">
            <div className="flex flex-wrap gap-1.5 font-mono text-[10px] uppercase tracking-wider">
              <span className="rounded-full bg-forest-night px-2.5 py-0.5 text-lime">
                {exercise.category}
              </span>
              <span className="rounded-full bg-mint px-2.5 py-0.5 text-leaf">
                {exercise.difficulty}
              </span>
              <span className="rounded-full bg-sage-mist px-2.5 py-0.5 text-forest-night">
                {exercise.sets} sets · {exercise.reps} · Rest {exercise.restSeconds}s
              </span>
            </div>

            <h2
              id="exercise-detail-title"
              className="font-display text-2xl font-semibold text-forest-night sm:text-3xl"
            >
              {exercise.name}
            </h2>
            <p className="text-xs text-forest-night/75">
              <strong>Primary muscles:</strong> {exercise.primaryMuscles.join(', ')} ·{' '}
              <strong>Secondary:</strong> {exercise.secondaryMuscles.join(', ')}
            </p>
          </div>

          {/* Structured 4-Part Form Guide */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-forest-night/10 bg-clinical-white p-4 space-y-1">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-leaf">
                1. Starting Position
              </h3>
              <p className="text-xs leading-relaxed text-forest-night/85">
                {exercise.instructions.startingPosition}
              </p>
            </div>
            <div className="rounded-2xl border border-forest-night/10 bg-clinical-white p-4 space-y-1">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-leaf">
                2. Movement Execution
              </h3>
              <p className="text-xs leading-relaxed text-forest-night/85">
                {exercise.instructions.execution}
              </p>
            </div>
            <div className="rounded-2xl border border-forest-night/10 bg-clinical-white p-4 space-y-1">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-leaf">
                3. Breathing Pattern
              </h3>
              <p className="text-xs leading-relaxed text-forest-night/85">
                {exercise.instructions.breathing}
              </p>
            </div>
            <div className="rounded-2xl border border-forest-night/10 bg-clinical-white p-4 space-y-1">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-chilli">
                4. Common Mistakes to Avoid
              </h3>
              <p className="text-xs leading-relaxed text-forest-night/85">
                {exercise.instructions.commonMistakes}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-start gap-2 rounded-2xl border border-leaf/25 bg-mint/45 p-3.5 text-xs text-forest-night/85">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
              <div>
                <strong>Modification option:</strong> {exercise.modifications}
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-2xl border border-turmeric/40 bg-turmeric/10 p-3.5 text-xs text-forest-night/85">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-chilli" />
              <div>
                <strong>Safety guidance:</strong> {exercise.safetyTips} Stop if you notice pain, dizziness, or unusual discomfort.
              </div>
            </div>

            <p className="font-mono text-[10px] text-forest-night/55">
              Reference: {exercise.dataSource}. Educational guidance only—not medical physical therapy.
            </p>
          </div>
        </motion.article>
      </div>
    </AnimatePresence>
  )
}
