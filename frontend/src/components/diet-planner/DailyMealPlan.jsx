import { MEAL_SLOTS } from '../../data/mealIngredients'
import { calculateDailyTotals } from '../../utils/mealNutritionCalculations'
import { MealCard } from './MealCard'

export function DailyMealPlan({
  activeDay,
  dayMeals,
  energyProfile,
  canShowTarget,
  onSwapMeal,
  onOpenRecipe,
}) {
  const totals = calculateDailyTotals(dayMeals)
  const targetKcal = canShowTarget && energyProfile ? energyProfile.goalTarget.midpoint : null
  const progressPct = targetKcal
    ? Math.min(100, Math.round((totals.calories / targetKcal) * 100))
    : null

  return (
    <section
      aria-labelledby="dp-daily-heading"
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            My Daily Plate · {activeDay}
          </span>
          <h2
            id="dp-daily-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl"
          >
            Today&apos;s plate, planned for you.
          </h2>
        </div>

        {/* Daily Nutrition Summary Strip */}
        <div className="space-y-2 lg:min-w-[380px]">
          <div className="grid grid-cols-4 gap-2 rounded-2xl border border-forest-night/10 bg-paper/75 p-3 text-center font-mono">
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                Total kcal
              </span>
              <span className="text-sm font-semibold text-forest-night">
                {totals.calories}
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                Protein
              </span>
              <span className="text-sm font-semibold text-leaf">
                {totals.protein}g
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                Carbs
              </span>
              <span className="text-sm font-semibold text-forest-night">
                {totals.carbs}g
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                Fat
              </span>
              <span className="text-sm font-semibold text-forest-night">
                {totals.fat}g
              </span>
            </div>
          </div>

          {targetKcal && (
            <div className="space-y-1">
              <div className="flex items-center justify-between font-mono text-[11px] text-forest-night/68">
                <span>Progress toward estimated goal ({targetKcal} kcal)</span>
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

      {/* Four Meal Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {MEAL_SLOTS.map((slot) => (
          <MealCard
            key={slot.id}
            slotLabel={slot.label}
            meal={dayMeals?.[slot.id]}
            onSwapMeal={(meal) => onSwapMeal(activeDay, slot.id, meal)}
            onOpenRecipe={onOpenRecipe}
          />
        ))}
      </div>
    </section>
  )
}
