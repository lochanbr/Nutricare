import { UtensilsCrossed } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatHealthNumber } from '../../i18n/localeFormatting'
import { MilestoneSection } from './MilestoneSection'
import { WeeklyInsights } from './WeeklyInsights'
import { WeightTracker } from './WeightTracker'
import { WorkoutHistory } from './WorkoutHistory'

export function LongTermProgress({
  insights,
  milestones,
  weeklyAnalytics,
  weightEntries,
  showWeightTracker,
  workoutHistory,
  measurementSystem,
  countryCode,
  onToggleShowWeight,
  onAddWeight,
  onUpdateWeight,
  onRemoveWeight,
  isSamplePreview,
}) {
  const { t, i18n } = useTranslation('dashboard')

  return (
    <div className="space-y-6">
      <WeeklyInsights
        insights={insights}
        measurementSystem={measurementSystem}
        isSamplePreview={isSamplePreview}
      />

      <WeightTracker
        weightEntries={weightEntries}
        showWeightTracker={showWeightTracker}
        measurementSystem={measurementSystem}
        countryCode={countryCode}
        onToggleShow={onToggleShowWeight}
        onAddWeight={onAddWeight}
        onUpdateWeight={onUpdateWeight}
        onRemoveWeight={onRemoveWeight}
        isSamplePreview={isSamplePreview}
      />

      <WorkoutHistory
        workoutHistory={workoutHistory}
        weeklyAnalytics={weeklyAnalytics}
        countryCode={countryCode}
        isSamplePreview={isSamplePreview}
      />

      {/* Long-Term Nutrition Patterns */}
      <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
              <UtensilsCrossed className="h-4.5 w-4.5" />
            </div>
            <h2 className="font-serif text-xl font-semibold text-clinical-white">
              {t('progress.nutritionProgress')}
            </h2>
          </div>

          {isSamplePreview && (
            <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
              Sample Data
            </span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
              {t('week.avgIntake')}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-lime">
              {weeklyAnalytics?.averageCalories != null
                ? `${formatHealthNumber(weeklyAnalytics.averageCalories, { lang: i18n.language })} kcal`
                : t('week.notRecorded')}
            </div>
          </div>

          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
              {t('today.protein')}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-clinical-white">
              {weeklyAnalytics?.avgProtein != null
                ? `${formatHealthNumber(weeklyAnalytics.avgProtein, { lang: i18n.language })} g`
                : t('week.notRecorded')}
            </div>
          </div>

          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
              {t('today.carbs')}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-clinical-white">
              {weeklyAnalytics?.avgCarbs != null
                ? `${formatHealthNumber(weeklyAnalytics.avgCarbs, { lang: i18n.language })} g`
                : t('week.notRecorded')}
            </div>
          </div>

          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
              {t('today.fat')}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-clinical-white">
              {weeklyAnalytics?.avgFat != null
                ? `${formatHealthNumber(weeklyAnalytics.avgFat, { lang: i18n.language })} g`
                : t('week.notRecorded')}
            </div>
          </div>

          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4 col-span-2 sm:col-span-1">
            <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
              Logged Days
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-lime">
              {formatHealthNumber(weeklyAnalytics?.recordedMealDaysCount || 0, {
                lang: i18n.language,
              })}{' '}
              / 7
            </div>
          </div>
        </div>
      </div>

      <MilestoneSection milestones={milestones} isSamplePreview={isSamplePreview} />
    </div>
  )
}
