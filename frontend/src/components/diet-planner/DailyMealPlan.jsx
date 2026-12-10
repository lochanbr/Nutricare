import { useTranslation } from 'react-i18next'
import { MEAL_SLOTS } from '../../data/mealIngredients'
import { translateDayName } from '../../i18n/contentTranslator'
import { getActiveSlotIds } from '../../utils/mealFiltering'
import { calculateDailyTotals } from '../../utils/mealNutritionCalculations'
import { MealCard } from './MealCard'

export function DailyMealPlan({
  activeDay,
  dayMeals,
  preferences,
  energyProfile,
  canShowTarget,
  completedSlots = {},
  recentlyAddedMeals = {},
  customMealPrices = {},
  onSwapMeal,
  onOpenRecipe,
  onToggleCompleted,
  onAddToGrocery,
}) {
  const { t } = useTranslation(['diet', 'common'])
  const activeSlotIds = getActiveSlotIds(preferences)
  const visibleSlots = MEAL_SLOTS.filter((slot) => activeSlotIds.includes(slot.id))

  const totals = calculateDailyTotals(dayMeals, {
    activeSlotIds,
    customMealPrices,
  })
  const targetKcal =
    canShowTarget && energyProfile ? energyProfile.goalTarget.midpoint : null
  const progressPct = targetKcal
    ? Math.min(100, Math.round((totals.calories / targetKcal) * 100))
    : null

  const completedCount = visibleSlots.filter(
    (s) => Boolean(completedSlots[`${activeDay}__${s.id}`]),
  ).length

  return (
    <section
      aria-labelledby="dp-daily-heading"
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            {t('diet:dailyPlate.eyebrow')} · {translateDayName(activeDay, t)} · {completedCount}/{visibleSlots.length} {t('diet:dailyPlate.completedSuffix')}
          </span>
          <h2
            id="dp-daily-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl"
          >
            {t('diet:dailyPlate.heading')}
          </h2>
        </div>

        {/* Daily Nutrition Summary Strip (with Fibre) */}
        <div className="space-y-2 lg:min-w-[430px]">
          <div className="grid grid-cols-5 gap-1.5 rounded-2xl border border-forest-night/10 bg-paper/75 p-3 text-center font-mono">
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                {t('diet:dailyPlate.totalKcal')}
              </span>
              <span className="text-sm font-semibold text-forest-night">
                {totals.calories}
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                {t('diet:dailyPlate.protein')}
              </span>
              <span className="text-sm font-semibold text-leaf">
                {totals.protein}g
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                {t('diet:dailyPlate.carbs')}
              </span>
              <span className="text-sm font-semibold text-forest-night">
                {totals.carbs}g
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                {t('diet:dailyPlate.fat')}
              </span>
              <span className="text-sm font-semibold text-forest-night">
                {totals.fat}g
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                {t('diet:dailyPlate.fibre')}
              </span>
              <span className="text-sm font-semibold text-leaf">
                {totals.fibre}g
              </span>
            </div>
          </div>

          {targetKcal && (
            <div className="space-y-1">
              <div className="flex items-center justify-between font-mono text-[11px] text-forest-night/68">
                <span>{t('diet:dailyPlate.progressLabel')} ({targetKcal} {t('common:units.kcal')})</span>
                <span>{progressPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-sage-mist">
                <div
                  style={{ width: `${progressPct}%` }}
                  className="h-full rounded-full bg-leaf transition-all duration-300"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Editorial Asymmetric Plate Layout: Featured Lunch + Companion Slots */}
      <div className="space-y-5">
        {visibleSlots
          .filter((s) => s.id === 'lunch')
          .map((slot) => {
            const meal = dayMeals?.[slot.id]
            return (
              <MealCard
                key={slot.id}
                featured
                slotLabel={t(`diet:dailyPlate.slots.${slot.id}`, { defaultValue: slot.label })}
                meal={meal}
                isCompleted={Boolean(completedSlots[`${activeDay}__${slot.id}`])}
                addedToGrocery={Boolean(meal && recentlyAddedMeals[meal.id])}
                customLocalPrice={meal ? customMealPrices[meal.id] : undefined}
                onSwapMeal={(m) => onSwapMeal(activeDay, slot.id, m)}
                onOpenRecipe={onOpenRecipe}
                onToggleCompleted={() => onToggleCompleted?.(activeDay, slot.id)}
                onAddToGrocery={(m) => onAddToGrocery?.(m)}
              />
            )
          })}

        <div
          className={`grid grid-cols-1 gap-5 ${
            visibleSlots.length === 3 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {visibleSlots
            .filter((s) => s.id !== 'lunch')
            .map((slot) => {
              const meal = dayMeals?.[slot.id]
              return (
                <MealCard
                  key={slot.id}
                  slotLabel={t(`diet:dailyPlate.slots.${slot.id}`, { defaultValue: slot.label })}
                  meal={meal}
                  isCompleted={Boolean(completedSlots[`${activeDay}__${slot.id}`])}
                  addedToGrocery={Boolean(meal && recentlyAddedMeals[meal.id])}
                  customLocalPrice={meal ? customMealPrices[meal.id] : undefined}
                  onSwapMeal={(m) => onSwapMeal(activeDay, slot.id, m)}
                  onOpenRecipe={onOpenRecipe}
                  onToggleCompleted={() => onToggleCompleted?.(activeDay, slot.id)}
                  onAddToGrocery={(m) => onAddToGrocery?.(m)}
                />
              )
            })}
        </div>
      </div>
    </section>
  )
}
