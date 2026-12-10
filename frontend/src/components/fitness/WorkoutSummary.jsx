import { Award, CheckCircle2, Flame, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function WorkoutSummary({
  summary,
  sessionTitle,
  routineExercises,
  completedSetsMap,
  skippedExerciseIds,
  progressOptIn,
  onEnableOptInSave,
  onRestartSession,
  onClose,
}) {
  const { t } = useTranslation('fitness')
  const skippedSet = new Set(skippedExerciseIds || [])

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-lime/35 bg-dark-surface p-6 text-center space-y-3">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-lime/15 text-lime">
          <Award className="h-7 w-7" />
        </div>
        <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-lime">
          {t('session.completeHeading')}
        </span>
        <h2 className="font-display text-3xl font-semibold text-clinical-white">
          Well done — {sessionTitle} finished!
        </h2>
        <p className="mx-auto max-w-lg text-xs leading-relaxed text-clinical-white/74">
          Consistent movement builds lasting strength and resilience. Hydrate calmly and give yourself 3–5 minutes of gentle cool-down stretching.
        </p>
      </div>

      {/* Completion Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 font-mono">
        <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5 text-center">
          <span className="block text-[10px] uppercase text-clinical-white/55">
            Completion
          </span>
          <span className="mt-1 block text-xl font-semibold text-lime">
            {summary.completionPct}%
          </span>
        </div>

        <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5 text-center">
          <span className="block text-[10px] uppercase text-clinical-white/55">
            Completed Ex.
          </span>
          <span className="mt-1 block text-xl font-semibold text-clinical-white">
            {summary.completedExercisesCount}/{summary.totalExercises}
          </span>
        </div>

        <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5 text-center">
          <span className="block text-[10px] uppercase text-clinical-white/55">
            Completed Sets
          </span>
          <span className="mt-1 block text-xl font-semibold text-clinical-white">
            {summary.completedSetsCount}/{summary.totalSets}
          </span>
        </div>

        <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5 text-center">
          <span className="block text-[10px] uppercase text-clinical-white/55">
            Duration
          </span>
          <span className="mt-1 block text-xl font-semibold text-clinical-white">
            {summary.durationMinutes} min
          </span>
        </div>

        <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5 text-center">
          <span className="block text-[10px] uppercase text-clinical-white/55">
            Skipped
          </span>
          <span className="mt-1 block text-xl font-semibold text-clinical-white">
            {summary.skippedExercisesCount}
          </span>
        </div>
      </div>

      {summary.illustrativeKcalEstimate !== null && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-clinical-white/12 bg-dark-surface/70 p-3.5 text-xs text-clinical-white/78">
          <Flame className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
          <p>
            <strong>Illustrative energy estimate:</strong> ~{summary.illustrativeKcalEstimate} kcal (rough MET-based estimate, not an exact physiological measurement).
          </p>
        </div>
      )}

      {/* Breakdown by exercise */}
      <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/75 p-4 space-y-2.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-lime">
          Session Breakdown
        </span>
        <ul className="divide-y divide-clinical-white/8 text-xs">
          {routineExercises.map((ex) => {
            const doneSets = completedSetsMap[ex.id] || 0
            const isSkipped = skippedSet.has(ex.id)
            return (
              <li key={ex.id} className="flex items-center justify-between gap-3 py-2">
                <span className="font-medium text-clinical-white">{ex.name}</span>
                <span className="font-mono text-[11px] text-clinical-white/75">
                  {isSkipped
                    ? 'Skipped'
                    : `${doneSets}/${ex.sets} sets`}
                </span>
              </li>
            )
          })}
        </ul>
      </div>

      {!progressOptIn ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lime/30 bg-leaf/25 p-4 text-xs text-clinical-white">
          <span>
            Progress history is session-only unless you opt in to save completed workouts locally on this device.
          </span>
          <button
            type="button"
            onClick={onEnableOptInSave}
            className="nc-focus-ring-dark min-h-[40px] rounded-full bg-lime px-4 py-1.5 font-semibold text-forest-night hover:bg-clinical-white cursor-pointer"
          >
            Opt In &amp; Save This Workout
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-2xl border border-lime/30 bg-leaf/25 p-3.5 font-mono text-xs text-lime">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Logged to your opted-in local Fitness Progress history on this device.</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onRestartSession}
          className="nc-focus-ring-dark inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-clinical-white/22 px-5 py-2.5 text-sm font-medium text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>{t('session.repeatSession')}</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="nc-focus-ring-dark min-h-[46px] rounded-full bg-lime px-6 py-2.5 text-sm font-semibold text-forest-night hover:bg-clinical-white cursor-pointer"
        >
          {t('session.returnHub')}
        </button>
      </div>
    </div>
  )
}
