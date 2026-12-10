import { Coins, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { GLOBAL_MEALS } from '../../data/globalMeals'
import { BUDGET_OPTIONS, MEAL_SLOTS } from '../../data/mealIngredients'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { formatCurrencyAmount } from '../../utils/globalFormatting'
import { getActiveSlotIds, isMealSafeForPreferences } from '../../utils/mealFiltering'

export function BudgetSelector({
  preferences,
  dayMeals,
  customMealPrices = {},
  onChangeBudget,
  onChangeCustomMealPrice,
  onResetCustomPrices,
  onOpenRecipe,
}) {
  const { t } = useTranslation(['diet', 'common'])
  const { countryContext } = useGlobalUser()
  const activeBudget =
    preferences.budget === 'budget' ? 'low' : preferences.budget || 'moderate'
  const activeSlotIds = getActiveSlotIds(preferences)
  const visibleSlots = MEAL_SLOTS.filter((s) => activeSlotIds.includes(s.id))
  const isIndia = !countryContext.isCountrySelected || countryContext.countryCode === 'IN'

  const dayMealList = visibleSlots
    .map((slot) => dayMeals?.[slot.id])
    .filter(Boolean)

  let enteredDailyTotal = 0
  let enteredCount = 0
  for (const meal of dayMealList) {
    const val = customMealPrices[meal.id]
    if (val !== undefined && val !== '' && Number.isFinite(Number(val))) {
      enteredDailyTotal += Number(val)
      enteredCount += 1
    }
  }

  const budgetFriendlyExamples = GLOBAL_MEALS.filter(
    (meal) =>
      (meal.budgetTier === 'low' || meal.budgetTier === 'budget') &&
      isMealSafeForPreferences(meal, preferences),
  ).slice(0, 4)

  return (
    <section
      aria-labelledby="dp-budget-heading"
      className="rounded-3xl border border-clinical-white/14 bg-forest-night p-5 sm:p-7 text-clinical-white space-y-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            <Coins className="h-3.5 w-3.5" />
            <span>
              {t('diet:budget.eyebrow')} · {countryContext.flag}{' '}
              {countryContext.isCountrySelected ? countryContext.countryName : 'Global'} (
              {countryContext.currencyCode})
            </span>
          </span>
          <h2
            id="dp-budget-heading"
            className="mt-1 font-display text-2xl font-medium text-clinical-white sm:text-3xl"
          >
            {t('diet:budget.heading')}
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-clinical-white/74">
            Choose a budget tier to prioritize accessible staple ingredients in your plan. NutriCare never fabricates verified grocery prices or exchange rates across countries—enter your own local meal prices in {countryContext.currencyCode} below to calculate your illustrative daily cost.
          </p>
        </div>

        {/* Low / Moderate / Flexible Selector */}
        <div
          role="radiogroup"
          aria-label="Global budget mode"
          className="flex flex-wrap gap-2 shrink-0"
        >
          {BUDGET_OPTIONS.map((opt) => {
            const selected = activeBudget === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChangeBudget(opt.id)}
                className={`nc-focus-ring-dark min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  selected
                    ? 'border-lime bg-lime text-forest-night'
                    : 'border-clinical-white/22 bg-dark-surface text-clinical-white hover:border-lime/55'
                }`}
              >
                {t(`diet:budget.${opt.id}`, { defaultValue: opt.label })}
              </button>
            )
          })}
        </div>
      </div>

      {/* Manual Local Price Adjuster */}
      <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/80 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-lime">
              Manual Price Adjustment ({countryContext.currencyCode} · {countryContext.currencySymbol})
            </h3>
            <p className="mt-0.5 text-xs text-clinical-white/65">
              Optional: enter what each meal costs where you shop. Costs are illustrative estimates only.
            </p>
          </div>
          {enteredCount > 0 && (
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-lime/15 px-3 py-1 font-mono text-xs font-semibold text-lime">
                Your Daily Est.:{' '}
                {formatCurrencyAmount(
                  Math.round(enteredDailyTotal * 100) / 100,
                  countryContext.currencyCode,
                )}
              </span>
              <button
                type="button"
                onClick={onResetCustomPrices}
                className="nc-focus-ring-dark inline-flex min-h-[36px] items-center gap-1 rounded-full border border-clinical-white/18 px-3 py-1 font-mono text-[11px] text-clinical-white/80 hover:border-lime hover:text-lime cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Clear Prices</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {dayMealList.map((meal) => {
            const val = customMealPrices[meal.id] ?? ''
            const placeholderCost =
              isIndia && meal.estimatedCostInr != null
                ? `e.g. ${meal.estimatedCostInr}`
                : 'Enter cost'
            return (
              <div
                key={meal.id}
                className="rounded-xl border border-clinical-white/12 bg-forest-night/75 p-3 space-y-2"
              >
                <p className="truncate text-xs font-medium text-clinical-white">
                  {meal.name}
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-lime">
                    {countryContext.currencySymbol}
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    aria-label={`Estimated cost in ${countryContext.currencyCode} for ${meal.name}`}
                    placeholder={placeholderCost}
                    value={val}
                    onChange={(e) => onChangeCustomMealPrice(meal.id, e.target.value)}
                    className="nc-focus-ring-dark min-h-[40px] w-full rounded-lg border border-clinical-white/18 bg-night px-2.5 font-mono text-xs text-clinical-white placeholder:text-clinical-white/40"
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Global Low-Budget Staple Highlights */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {budgetFriendlyExamples.map((meal) => (
          <button
            key={meal.id}
            type="button"
            onClick={() => onOpenRecipe(meal)}
            className="nc-focus-ring-dark flex flex-col justify-between rounded-2xl border border-clinical-white/12 bg-dark-surface/65 p-4 text-left hover:border-lime/45 transition-colors cursor-pointer"
          >
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-lime">
                {meal.cuisineLabel || meal.globalCuisine} · {meal.prepTimeMinutes} min
              </span>
              <h3 className="mt-1 font-display text-base font-medium text-clinical-white">
                {meal.name}
              </h3>
              <p className="mt-1 text-xs text-clinical-white/68">
                {meal.affordableAlternatives[0]}
              </p>
            </div>
            <p className="mt-3 font-mono text-xs text-clinical-white/80">
              {meal.calories} kcal · P {meal.protein}g · Fibre {meal.fibre ?? 0}g
            </p>
          </button>
        ))}
      </div>
    </section>
  )
}
