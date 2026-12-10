import { CheckCircle2, Dumbbell, Trophy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { formatHealthNumber, formatLocaleDate } from '../../i18n/localeFormatting'

export function WorkoutHistory({
  workoutHistory,
  weeklyAnalytics,
  countryCode,
  isSamplePreview,
}) {
  const { t, i18n } = useTranslation('dashboard')
  const sessions = [...(workoutHistory || [])].sort(
    (a, b) => new Date(b.completedAt) - new Date(a.completedAt),
  )

  const totalSessions = sessions.length
  const totalMinutes = sessions.reduce(
    (sum, s) => sum + Number(s.durationMinutes || 0),
    0,
  )
  const longestSessionMin =
    sessions.length > 0
      ? Math.max(...sessions.map((s) => Number(s.durationMinutes || 0)))
      : null

  return (
    <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <Dumbbell className="h-4.5 w-4.5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-clinical-white">
            {t('progress.fitnessProgress')}
          </h2>
        </div>

        {isSamplePreview && (
          <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
            Sample Data
          </span>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
            {t('week.totalSessions')}
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-clinical-white">
            {formatHealthNumber(totalSessions, { lang: i18n.language })}
          </div>
        </div>

        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
            {t('week.totalExerciseTime')}
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-lime">
            {formatHealthNumber(totalMinutes, { lang: i18n.language })} min
          </div>
        </div>

        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
            7-Day Active
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-clinical-white">
            {formatHealthNumber(weeklyAnalytics?.activeWorkoutDaysCount || 0, {
              lang: i18n.language,
            })}{' '}
            / 7
          </div>
        </div>

        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
            Best Duration
          </div>
          <div className="mt-1 flex items-center gap-1 font-mono text-xl font-bold text-turmeric">
            {longestSessionMin != null ? (
              <>
                <Trophy className="h-4 w-4 shrink-0" />
                <span>
                  {formatHealthNumber(longestSessionMin, { lang: i18n.language })} min
                </span>
              </>
            ) : (
              '—'
            )}
          </div>
        </div>
      </div>

      {sessions.length > 0 ? (
        <ul className="mt-5 max-h-56 space-y-2.5 overflow-y-auto pr-1">
          {sessions.slice(0, 10).map((wo) => (
            <li
              key={wo.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-clinical-white/10 bg-forest-night/55 px-4 py-3 text-sm"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-lime" />
                <div>
                  <div className="font-medium text-clinical-white">{wo.title}</div>
                  <div className="font-mono text-[11px] text-sage-mist/70">
                    {formatLocaleDate(wo.completedAt, {
                      lang: i18n.language,
                      countryCode,
                    })}
                  </div>
                </div>
              </div>
              <div className="font-mono text-xs text-lime">
                {formatHealthNumber(wo.durationMinutes || 0, { lang: i18n.language })} min ·{' '}
                {formatHealthNumber(wo.completedSetsCount || 0, { lang: i18n.language })}/
                {formatHealthNumber(wo.totalSets || 0, { lang: i18n.language })} sets
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border border-dashed border-clinical-white/20 bg-forest-night/40 p-5 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-sm font-semibold text-clinical-white">
              {t('today.emptyWorkoutsTitle')}
            </p>
            <p className="mt-1 text-xs text-sage-mist/75">
              {t('today.emptyWorkoutsBody')}
            </p>
          </div>
          <Link
            to="/fitness"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-lime px-5 py-2.5 text-xs font-semibold text-forest-night hover:bg-clinical-white"
          >
            <Dumbbell className="h-4 w-4" />
            <span>{t('today.openFitness')}</span>
          </Link>
        </div>
      )}
    </div>
  )
}
