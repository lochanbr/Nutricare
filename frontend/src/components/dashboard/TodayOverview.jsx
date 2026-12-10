import { ActivityTracker } from './ActivityTracker'
import { DailyEnergyCard } from './DailyEnergyCard'
import { MacronutrientCard } from './MacronutrientCard'
import { SleepTracker } from './SleepTracker'
import { WaterTracker } from './WaterTracker'

export function TodayOverview({
  dayMetrics,
  energyProfile,
  waterGoalMl,
  measurementSystem,
  onAddQuickMeal,
  onRemoveMeal,
  onSetWaterGoalMl,
  onAddWaterMl,
  onRemoveWaterEntry,
  onSaveSleep,
  isSamplePreview,
}) {
  const targetCalories = energyProfile?.goalTarget?.midpoint || null
  const macroTargets = energyProfile?.macros || null

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <DailyEnergyCard
        dayMetrics={dayMetrics}
        targetCalories={targetCalories}
        onAddQuickMeal={onAddQuickMeal}
        onRemoveMeal={onRemoveMeal}
        isSamplePreview={isSamplePreview}
      />

      <MacronutrientCard
        dayMetrics={dayMetrics}
        macroTargets={macroTargets}
        isSamplePreview={isSamplePreview}
      />

      <WaterTracker
        dayMetrics={dayMetrics}
        waterGoalMl={waterGoalMl}
        measurementSystem={measurementSystem}
        onSetWaterGoalMl={onSetWaterGoalMl}
        onAddWaterMl={onAddWaterMl}
        onRemoveWaterEntry={onRemoveWaterEntry}
        isSamplePreview={isSamplePreview}
      />

      <SleepTracker
        dayMetrics={dayMetrics}
        onSaveSleep={onSaveSleep}
        isSamplePreview={isSamplePreview}
      />

      <ActivityTracker dayMetrics={dayMetrics} isSamplePreview={isSamplePreview} />
    </div>
  )
}
