import { Activity, CalendarCheck2, Clock, RotateCcw, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { formatLocaleDate } from '../../i18n/localeFormatting'
import { calculateFitnessProgressStats } from '../../utils/fitnessPlannerUtils'

export function FitnessProgress({
  workoutHistory,
  progressOptIn,
  onToggleOptIn,
  onResetProgress,
  trainingDaysTarget,
}) {
  const { t, i18n } = useTranslation(['fitness', 'common'])
  const { countryContext } = useGlobalUser()
  const stats = calculateFitnessProgressStats(workoutHistory)
  const consistencyPct = Math.min(
    100,
    Math.round(
      (stats.weeklyWorkoutCount / Math.max(1, Number(trainingDaysTarget || 4))) *
        100,
    ),
  )

  return (
    <section
      aria-labelledby="fit-progress-heading"
      className="rounded-3xl border border-clinical-white/14 bg-dark-surface p-5 sm:p-7 text-clinical-white space-y-6"
    >
      <div className="flex flex-col gap-4 border-b border-clinical-white/12 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>{t('fitness:progress.eyebrow')}</span>
          </span>
          <h2
            id="fit-progress-heading"
            className="mt-1 font-display text-2xl font-medium text-clinical-white sm:text-3xl"
          >
            {t('fitness:progress.heading')}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-clinical-white/18 bg-forest-night px-4 py-2 text-xs text-clinical-white cursor-pointer select-none">
            <input
              type="checkbox"
              checked={progressOptIn}
              onChange={(e) => onToggleOptIn(e.target.checked)}
              className="h-4 w-4 rounded border-clinical-white/30 accent-lime cursor-pointer"
            />
            <span>{t('fitness:progress.optInLabel')}</span>
          </label>

          <button
            type="button"
            onClick={onResetProgress}
            className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-forest-night px-4 py-2 font-mono text-xs text-clinical-white/80 hover:border-lime hover:text-lime cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('fitness:progress.resetProgress')}</span>
          </button>
        </div>
      </div>

      {/* Progress Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 font-mono">
        <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/75 p-4">
          <span className="inline-flex items-center gap-1 text-[10px] uppercase text-clinical-white/55">
            <CalendarCheck2 className="h-3.5 w-3.5 text-lime" />
            <span>{t('fitness:progress.weeklyWorkouts')}</span>
          </span>
          <span className="mt-1 block text-2xl font-semibold text-lime">
            {stats.weeklyWorkoutCount}
          </span>
        </div>

        <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/75 p-4">
          <span className="inline-flex items-center gap-1 text-[10px] uppercase text-clinical-white/55">
            <Activity className="h-3.5 w-3.5 text-lime" />
            <span>{t('fitness:progress.completedSessions')}</span>
          </span>
          <span className="mt-1 block text-2xl font-semibold text-clinical-white">
            {stats.totalCompletedSessions}
          </span>
        </div>

        <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/75 p-4">
          <span className="inline-flex items-center gap-1 text-[10px] uppercase text-clinical-white/55">
            <Clock className="h-3.5 w-3.5 text-lime" />
            <span>{t('fitness:progress.totalTime')}</span>
          </span>
          <span className="mt-1 block text-2xl font-semibold text-clinical-white">
            {stats.totalWorkoutMinutes} {t('common:units.min')}
          </span>
        </div>

        <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/75 p-4">
          <span className="block text-[10px] uppercase text-clinical-white/55">
            {t('fitness:progress.consistency')}
          </span>
          <span className="mt-1 block text-2xl font-semibold text-lime">
            {consistencyPct}%
          </span>
        </div>
      </div>

      {/* Recent Workout History */}
      {stats.recentHistory.length > 0 ? (
        <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/75 p-4 space-y-2.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-lime">
            Recent Workout History ({progressOptIn ? 'Saved Locally' : 'Current Session Only'})
          </span>
          <ul className="divide-y divide-clinical-white/10 text-xs">
            {stats.recentHistory.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <div>
                  <span className="font-medium text-clinical-white">
                    {item.title}
                  </span>
                  <span className="ml-2 font-mono text-[10px] text-clinical-white/55">
                    {formatLocaleDate(item.completedAt, {
                      lang: i18n.language,
                      countryCode: countryContext.countryCode,
                    })}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-lime">
                  {item.completionPct}% · {item.completedSetsCount}/{item.totalSets} sets · {item.durationMinutes} min
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4 text-xs text-clinical-white/70">
          No completed workouts recorded yet. Finish any workout session above to view your summary here—no login or account required.
        </p>
      )}
    </section>
  )
}
