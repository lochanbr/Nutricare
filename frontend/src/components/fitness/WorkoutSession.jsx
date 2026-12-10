import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Pause,
  Play,
  SkipForward,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { calculateWorkoutSessionSummary } from '../../utils/fitnessPlannerUtils'
import { ExerciseDemonstration } from './ExerciseDemonstration'
import { RestTimer } from './RestTimer'
import { WorkoutSummary } from './WorkoutSummary'

export function WorkoutSession({
  isOpen,
  sessionTitle,
  routineExercises,
  weightKg,
  isUnderAge,
  progressOptIn,
  onEnableOptInSave,
  onWorkoutFinished,
  onClose,
}) {
  const { t } = useTranslation(['fitness', 'common'])
  const [hasStarted, setHasStarted] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isFinished, setIsFinished] = useState(false)

  const [currentIndex, setCurrentIndex] = useState(0)
  const [completedSetsMap, setCompletedSetsMap] = useState({})
  const [skippedExerciseIds, setSkippedExerciseIds] = useState([])

  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [isResting, setIsResting] = useState(false)
  const [restSecondsRemaining, setRestSecondsRemaining] = useState(0)

  // Session elapsed timer + rest countdown timer
  useEffect(() => {
    if (!isOpen || !hasStarted || isPaused || isFinished) return

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
      setRestSecondsRemaining((prev) => {
        if (prev <= 1) {
          setIsResting(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [isOpen, hasStarted, isPaused, isFinished])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen || !Array.isArray(routineExercises) || routineExercises.length === 0) {
    return null
  }

  const currentExercise = routineExercises[currentIndex] || routineExercises[0]
  const nextExercise = routineExercises[currentIndex + 1] || null
  const totalExercises = routineExercises.length

  const totalSetsForCurrent = Number(currentExercise.sets || 3)
  const doneSetsForCurrent = Math.min(
    totalSetsForCurrent,
    Number(completedSetsMap[currentExercise.id] || 0),
  )
  const displaySetNumber = Math.min(totalSetsForCurrent, doneSetsForCurrent + 1)

  const progressPct = Math.round(
    ((currentIndex + (doneSetsForCurrent / Math.max(1, totalSetsForCurrent))) /
      Math.max(1, totalExercises)) *
      100,
  )

  const handleCompleteSet = () => {
    if (!hasStarted) setHasStarted(true)
    const nextDone = Math.min(totalSetsForCurrent, doneSetsForCurrent + 1)
    setCompletedSetsMap((prev) => ({ ...prev, [currentExercise.id]: nextDone }))
    setSkippedExerciseIds((prev) => prev.filter((id) => id !== currentExercise.id))

    if (nextDone < totalSetsForCurrent && currentExercise.restSeconds > 0) {
      setRestSecondsRemaining(currentExercise.restSeconds)
      setIsResting(true)
    } else if (nextDone === totalSetsForCurrent && currentIndex < totalExercises - 1) {
      // Automatically open brief rest before next exercise if rest > 0
      if (currentExercise.restSeconds > 0) {
        setRestSecondsRemaining(currentExercise.restSeconds)
        setIsResting(true)
      }
    }
  }

  const handleSkipExercise = () => {
    setSkippedExerciseIds((prev) =>
      prev.includes(currentExercise.id) ? prev : [...prev, currentExercise.id],
    )
    setIsResting(false)
    setRestSecondsRemaining(0)
    if (currentIndex < totalExercises - 1) {
      setCurrentIndex((prev) => prev + 1)
    }
  }

  const handleFinishWorkout = () => {
    setIsResting(false)
    setRestSecondsRemaining(0)
    setIsFinished(true)
    const summary = calculateWorkoutSessionSummary({
      routineExercises,
      completedSetsMap,
      skippedExerciseIds,
      elapsedSeconds: Math.max(60, elapsedSeconds),
      weightKg,
      isUnderAge,
    })
    onWorkoutFinished?.({
      id: `session-${Date.now()}`,
      title: sessionTitle,
      completedAt: new Date().toISOString(),
      ...summary,
    })
  }

  const handleRestartSession = () => {
    setHasStarted(false)
    setIsPaused(false)
    setIsFinished(false)
    setCurrentIndex(0)
    setCompletedSetsMap({})
    setSkippedExerciseIds([])
    setElapsedSeconds(0)
    setIsResting(false)
    setRestSecondsRemaining(0)
  }

  const summary = calculateWorkoutSessionSummary({
    routineExercises,
    completedSetsMap,
    skippedExerciseIds,
    elapsedSeconds,
    weightKg,
    isUnderAge,
  })

  const formatClock = (s) => {
    const mins = Math.floor(s / 60)
    const secs = s % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="workout-session-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-night/82 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="relative z-10 max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl border border-clinical-white/15 bg-forest-night p-4 text-clinical-white sm:rounded-3xl sm:p-7 space-y-5">
        {/* Session Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-clinical-white/12 pb-3.5">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
              {t('fitness:session.activeTitle')} · {t('fitness:session.elapsed')} {formatClock(elapsedSeconds)}
            </span>
            <h2
              id="workout-session-title"
              className="mt-0.5 font-display text-xl font-semibold text-clinical-white sm:text-2xl"
            >
              {sessionTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {!isFinished && (
              <>
                {!hasStarted ? (
                  <button
                    type="button"
                    onClick={() => {
                      setHasStarted(true)
                      setIsPaused(false)
                    }}
                    className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{t('common:actions.start')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/22 bg-dark-surface px-4 py-2 text-xs font-semibold text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
                  >
                    {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    <span>{isPaused ? t('common:actions.resume') : t('common:actions.pause')}</span>
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              aria-label="Close workout session"
              onClick={onClose}
              className="nc-focus-ring-dark inline-flex h-11 w-11 items-center justify-center rounded-full border border-clinical-white/18 bg-dark-surface text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {isFinished ? (
          <WorkoutSummary
            summary={summary}
            sessionTitle={sessionTitle}
            routineExercises={routineExercises}
            completedSetsMap={completedSetsMap}
            skippedExerciseIds={skippedExerciseIds}
            progressOptIn={progressOptIn}
            onEnableOptInSave={() => {
              onEnableOptInSave?.({
                id: `session-${Date.now()}`,
                title: sessionTitle,
                completedAt: new Date().toISOString(),
                ...summary,
              })
            }}
            onRestartSession={handleRestartSession}
            onClose={onClose}
          />
        ) : (
          <>
            {/* Overall Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[11px] text-clinical-white/75">
                <span>
                  Exercise {currentIndex + 1} of {totalExercises}
                </span>
                <span className="text-lime">{progressPct}% complete</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-dark-surface">
                <div
                  style={{ width: `${Math.max(4, progressPct)}%` }}
                  className="h-full rounded-full bg-lime transition-all duration-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left: Demonstration & Cues */}
              <div className="lg:col-span-6 space-y-3">
                <ExerciseDemonstration exercise={currentExercise} />

                <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/75 p-4 space-y-2 text-xs">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-lime">
                    Form &amp; Breathing Cues
                  </span>
                  <p className="text-clinical-white/85">
                    <strong>Execution:</strong> {currentExercise.instructions.execution}
                  </p>
                  <p className="text-clinical-white/72">
                    <strong>Breathing:</strong> {currentExercise.instructions.breathing}
                  </p>
                </div>
              </div>

              {/* Right: Current Set, Controls & Rest Timer */}
              <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
                <div className="rounded-2xl border border-clinical-white/14 bg-dark-surface/80 p-5 space-y-4">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-lime">
                      Target: {currentExercise.primaryMuscles.join(', ')}
                    </span>
                    <h3 className="mt-1 font-display text-2xl font-medium text-clinical-white">
                      {currentExercise.name}
                    </h3>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-clinical-white/10 bg-forest-night p-3 text-center font-mono">
                    <div>
                      <span className="block text-[10px] uppercase text-clinical-white/55">
                        Current Set
                      </span>
                      <span className="text-lg font-semibold text-lime">
                        {displaySetNumber} / {totalSetsForCurrent}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-clinical-white/55">
                        Target
                      </span>
                      <span className="text-sm font-semibold text-clinical-white">
                        {currentExercise.reps}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-clinical-white/55">
                        Completed Sets
                      </span>
                      <span className="text-lg font-semibold text-clinical-white">
                        {doneSetsForCurrent}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={doneSetsForCurrent >= totalSetsForCurrent}
                    onClick={handleCompleteSet}
                    className={`nc-focus-ring-dark flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                      doneSetsForCurrent >= totalSetsForCurrent
                        ? 'bg-leaf text-lime opacity-90 cursor-default'
                        : 'bg-lime text-forest-night hover:bg-clinical-white'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                    <span>
                      {doneSetsForCurrent >= totalSetsForCurrent
                        ? `${t('fitness:session.allSetsDone')} (${totalSetsForCurrent})`
                        : `${t('fitness:session.completeSet')} ${displaySetNumber}`}
                    </span>
                  </button>
                </div>

                <RestTimer
                  isResting={isResting}
                  remainingSeconds={restSecondsRemaining}
                  defaultRestSeconds={currentExercise.restSeconds || 45}
                  onStartRest={() => {
                    if (!hasStarted) setHasStarted(true)
                    setRestSecondsRemaining(currentExercise.restSeconds || 45)
                    setIsResting(true)
                  }}
                  onSkipRest={() => {
                    setIsResting(false)
                    setRestSecondsRemaining(0)
                  }}
                  onAddSeconds={(delta) =>
                    setRestSecondsRemaining((prev) => prev + delta)
                  }
                />

                {/* Next Exercise Preview */}
                {nextExercise && (
                  <div className="rounded-xl border border-clinical-white/10 bg-dark-surface/65 px-4 py-2.5 font-mono text-xs text-clinical-white/75">
                    Up next: <strong className="text-clinical-white">{nextExercise.name}</strong> ({nextExercise.sets}×{nextExercise.reps})
                  </div>
                )}

                <p className="flex items-start gap-2 rounded-xl border border-turmeric/35 bg-turmeric/10 p-2.5 text-[11px] text-clinical-white/80">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-turmeric" />
                  <span>
                    Stop immediately if you feel sharp pain, chest discomfort, or dizziness. Modify anytime.
                  </span>
                </p>
              </div>
            </div>

            {/* Bottom Navigation Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-clinical-white/12 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => {
                    setIsResting(false)
                    setRestSecondsRemaining(0)
                    setCurrentIndex((prev) => Math.max(0, prev - 1))
                  }}
                  className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1 rounded-full border border-clinical-white/18 bg-dark-surface px-4 py-2 text-xs font-medium text-clinical-white disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>{t('fitness:session.previous')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSkipExercise}
                  className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1 rounded-full border border-clinical-white/18 bg-dark-surface px-4 py-2 text-xs font-medium text-clinical-white/80 hover:border-lime hover:text-lime cursor-pointer"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  <span>{t('common:actions.skip')}</span>
                </button>

                <button
                  type="button"
                  disabled={currentIndex >= totalExercises - 1}
                  onClick={() => {
                    setIsResting(false)
                    setRestSecondsRemaining(0)
                    setCurrentIndex((prev) => Math.min(totalExercises - 1, prev + 1))
                  }}
                  className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1 rounded-full border border-clinical-white/18 bg-dark-surface px-4 py-2 text-xs font-medium text-clinical-white disabled:opacity-40 cursor-pointer"
                >
                  <span>{t('fitness:session.next')}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleFinishWorkout}
                className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-5 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{t('fitness:session.finish')}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
