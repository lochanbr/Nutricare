import { Dumbbell, Info, PieChart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatHealthNumber } from '../../i18n/localeFormatting'
import { SleepTrendChart } from './SleepTrendChart'
import { WeeklyCalorieChart } from './WeeklyCalorieChart'

export function WeeklyOverview({
  weeklyAnalytics,
  measurementSystem,
  countryCode,
  isSamplePreview,
}) {
  const { t, i18n } = useTranslation('dashboard')

  const macroCards = [
    {
      label: t('today.protein'),
      val: weeklyAnalytics?.avgProtein,
      color: 'text-lime',
    },
    {
      label: t('today.carbs'),
      val: weeklyAnalytics?.avgCarbs,
      color: 'text-turmeric',
    },
    {
      label: t('today.fat'),
      val: weeklyAnalytics?.avgFat,
      color: 'text-clinical-white',
    },
    {
      label: t('today.fibre'),
      val: weeklyAnalytics?.avgFibre,
      color: 'text-sage-mist',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-2xl border border-clinical-white/12 bg-dark-surface/80 px-4 py-3 text-xs leading-relaxed text-sage-mist/85">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
        <span>{t('week.recordedDaysNote')}</span>
      </div>

      <WeeklyCalorieChart
        weeklyAnalytics={weeklyAnalytics}
        countryCode={countryCode}
        isSamplePreview={isSamplePreview}
      />

      <SleepTrendChart
        weeklyAnalytics={weeklyAnalytics}
        measurementSystem={measurementSystem}
        countryCode={countryCode}
        isSamplePreview={isSamplePreview}
      />

      {/* Workout Consistency + Weekly Nutrition Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
                <Dumbbell className="h-4.5 w-4.5" />
              </div>
              <h2 className="font-serif text-xl font-semibold text-clinical-white">
                {t('week.workoutTrend')}
              </h2>
            </div>
            {isSamplePreview && (
              <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
                Sample Data
              </span>
            )}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
                {t('week.totalSessions')}
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-lime">
                {formatHealthNumber(weeklyAnalytics?.totalWorkouts || 0, {
                  lang: i18n.language,
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
                {t('week.totalExerciseTime')}
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-clinical-white">
                {formatHealthNumber(weeklyAnalytics?.totalWorkoutMinutes || 0, {
                  lang: i18n.language,
                })}{' '}
                min
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-2 rounded-2xl border border-clinical-white/10 bg-forest-night/50 p-3 text-center">
            {(weeklyAnalytics?.days || []).map((d) => (
              <div key={d.dateKey} className="flex flex-col items-center gap-1.5 py-1">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs font-bold ${
                    d.hasWorkoutRecord
                      ? 'bg-lime text-forest-night'
                      : 'border border-dashed border-clinical-white/20 text-sage-mist/50'
                  }`}
                >
                  {d.hasWorkoutRecord
                    ? formatHealthNumber(d.workoutCount, { lang: i18n.language })
                    : '—'}
                </div>
                <span className="font-mono text-[10px] text-sage-mist/70">
                  {d.dateKey.slice(5)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
                <PieChart className="h-4.5 w-4.5" />
              </div>
              <h2 className="font-serif text-xl font-semibold text-clinical-white">
                {t('week.nutritionSummary')}
              </h2>
            </div>
            {isSamplePreview && (
              <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
                Sample Data
              </span>
            )}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {macroCards.map((mc) => (
              <div
                key={mc.label}
                className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4"
              >
                <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
                  {mc.label}
                </div>
                <div className={`mt-1 font-mono text-xl font-bold ${mc.color}`}>
                  {mc.val != null
                    ? `${formatHealthNumber(mc.val, { lang: i18n.language })} g`
                    : t('week.notRecorded')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
