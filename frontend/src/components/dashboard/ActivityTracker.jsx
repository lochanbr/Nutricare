import { CheckCircle2, Dumbbell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { formatHealthNumber } from '../../i18n/localeFormatting'

export function ActivityTracker({ dayMetrics, isSamplePreview }) {
  const { t, i18n } = useTranslation('dashboard')
  const workouts = dayMetrics?.workouts || []

  return (
    <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <Dumbbell className="h-4.5 w-4.5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-clinical-white">
            {t('today.activityTitle')}
          </h2>
        </div>

        {isSamplePreview && (
          <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
            Sample Data
          </span>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/70">
            {t('today.completedWorkouts')}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-clinical-white">
            {formatHealthNumber(dayMetrics?.workoutCount || 0, { lang: i18n.language })}
          </div>
        </div>

        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/70">
            {t('today.workoutDuration')}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-lime">
            {formatHealthNumber(dayMetrics?.workoutMinutes || 0, { lang: i18n.language })} min
          </div>
        </div>

        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/70">
            {t('today.exercisesCompleted')}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-clinical-white">
            {formatHealthNumber(dayMetrics?.exercisesCompleted || 0, { lang: i18n.language })}
          </div>
        </div>
      </div>

      {workouts.length > 0 ? (
        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {workouts.map((wo) => (
            <li
              key={wo.id}
              className="flex items-start gap-3 rounded-2xl border border-lime/25 bg-forest-night/65 p-4"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-lime" />
              <div className="min-w-0">
                <p className="font-semibold text-clinical-white">{wo.title}</p>
                <p className="mt-1 font-mono text-xs text-sage-mist/75">
                  {formatHealthNumber(wo.durationMinutes || 0, { lang: i18n.language })} min ·{' '}
                  {formatHealthNumber(wo.completedExercisesCount || 0, { lang: i18n.language })}{' '}
                  exercises · {formatHealthNumber(wo.completionPct || 100, { lang: i18n.language })}%
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-clinical-white/20 bg-forest-night/40 p-5 text-center sm:flex-row sm:text-left">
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
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-lime px-5 py-2.5 text-xs font-semibold text-forest-night transition-colors hover:bg-clinical-white"
          >
            <Dumbbell className="h-4 w-4" />
            <span>{t('today.openFitness')}</span>
          </Link>
        </div>
      )}
    </div>
  )
}
