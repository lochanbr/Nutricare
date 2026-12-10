import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'

export function JourneyProgress({
  currentStep,
  maxReachableStep,
  onSelectStep,
}) {
  const { t } = useTranslation('journey')
  const JOURNEY_STEPS = [
    { id: 1, code: '01', title: t('steps.aboutYou').replace(/^01\s*—\s*/, '') },
    { id: 2, code: '02', title: t('steps.lifestyle').replace(/^02\s*—\s*/, '') },
    { id: 3, code: '03', title: t('steps.goals').replace(/^03\s*—\s*/, '') },
    { id: 4, code: '04', title: t('steps.energy').replace(/^04\s*—\s*/, '') },
  ]
  const prefersReduced = useReducedMotionPreference()
  const totalSteps = JOURNEY_STEPS.length
  const remaining = totalSteps - currentStep
  const progressPercent = (currentStep / totalSteps) * 100
  const activeStepInfo = JOURNEY_STEPS.find((s) => s.id === currentStep) || JOURNEY_STEPS[0]

  return (
    <div className="space-y-4">
      {/* Top status line */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="rounded-full bg-lime/15 px-2.5 py-1 font-mono text-xs font-medium text-lime">
            {activeStepInfo.code} — {activeStepInfo.title}
          </span>
          <span className="font-mono text-xs text-clinical-white/60">
            Step {currentStep} of {totalSteps}
          </span>
        </div>

        <span className="font-mono text-xs text-clinical-white/60">
          {remaining === 0
            ? 'Blueprint ready'
            : `${remaining} ${remaining === 1 ? 'step' : 'steps'} remaining`}
        </span>
      </div>

      {/* Animated progress bar */}
      <div
        role="progressbar"
        aria-valuenow={currentStep}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-label={`Journey progress: step ${currentStep} of ${totalSteps}`}
        className="h-1.5 w-full overflow-hidden rounded-full bg-clinical-white/10"
      >
        <motion.div
          className="h-full rounded-full bg-lime"
          initial={false}
          animate={{ width: `${progressPercent}%` }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.45, ease: ORGANIC_EASE }
          }
        />
      </div>

      {/* 4-step labelled pills */}
      <nav aria-label="Journey steps" className="grid grid-cols-4 gap-2">
        {JOURNEY_STEPS.map((step) => {
          const isCurrent = step.id === currentStep
          const isCompleted = step.id < currentStep
          const canJump = step.id <= maxReachableStep && step.id !== currentStep

          return (
            <button
              key={step.id}
              type="button"
              disabled={!canJump}
              onClick={() => canJump && onSelectStep(step.id)}
              aria-current={isCurrent ? 'step' : undefined}
              className={`nc-focus-ring-dark flex min-h-[44px] items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-colors ${
                isCurrent
                  ? 'border-lime/70 bg-leaf/40 text-clinical-white'
                  : isCompleted
                    ? 'border-clinical-white/16 bg-dark-surface/75 text-clinical-white/85 hover:border-lime/40 cursor-pointer'
                    : canJump
                      ? 'border-clinical-white/12 bg-dark-surface/50 text-clinical-white/70 hover:border-clinical-white/30 cursor-pointer'
                      : 'border-clinical-white/8 bg-dark-surface/30 text-clinical-white/40 cursor-default'
              }`}
            >
              <span
                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-medium ${
                  isCurrent
                    ? 'bg-lime text-forest-night'
                    : isCompleted
                      ? 'bg-lime/20 text-lime'
                      : 'bg-clinical-white/10 text-clinical-white/50'
                }`}
              >
                {isCompleted ? <Check className="h-3 w-3 stroke-[2.5]" /> : step.code}
              </span>
              <span className="hidden sm:inline truncate text-xs font-medium">
                {step.title}
              </span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
