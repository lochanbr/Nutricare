import { Sparkles } from 'lucide-react'
import { INDIAN_MEALS } from '../../data/indianMeals'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { formatIllustrativeMealCost } from '../../utils/globalFormatting'
import { isMealSafeForPreferences } from '../../utils/mealFiltering'

export function StudentBudgetMode({
  studentMode,
  dailyBudgetInr,
  preferences,
  currentDayCostInr,
  onToggleStudentMode,
  onChangeDailyBudget,
  onOpenRecipe,
}) {
  const { countryContext } = useGlobalUser()
  const isIndiaOrUnset = !countryContext.isCountrySelected || countryContext.countryCode === 'IN'
  const budgetFriendlyMeals = INDIAN_MEALS.filter(
    (meal) =>
      meal.budgetTier === 'budget' && isMealSafeForPreferences(meal, preferences),
  ).slice(0, 6)

  const withinBudget = currentDayCostInr <= dailyBudgetInr

  return (
    <section
      aria-labelledby="dp-student-heading"
      className="rounded-3xl border border-clinical-white/14 bg-forest-night p-5 sm:p-7 text-clinical-white space-y-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Student Budget Mode</span>
          </span>
          <h2
            id="dp-student-heading"
            className="mt-1 font-display text-2xl font-medium text-clinical-white sm:text-3xl"
          >
            Eat well without stretching your budget.
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-clinical-white/72">
            Prioritizes practical, affordable home-cooked staples like poha, upma, idli, dal-rice, ragi mudde, khichdi, roasted chana, eggs, and groundnuts. Cost figures are illustrative home-ingredient estimates and vary by city and season.
          </p>
        </div>

        <button
          type="button"
          aria-pressed={studentMode}
          onClick={onToggleStudentMode}
          className={`nc-focus-ring-dark inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
            studentMode
              ? 'border-lime bg-lime text-forest-night'
              : 'border-clinical-white/22 bg-dark-surface text-clinical-white hover:border-lime/55'
          }`}
        >
          <span>{studentMode ? 'Student Mode Active' : 'Activate Student Mode'}</span>
        </button>
      </div>

      {/* Daily Budget Selector */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-clinical-white/12 bg-dark-surface/80 p-4 sm:grid-cols-12 sm:items-center">
        <div className="sm:col-span-7 space-y-2">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-clinical-white/75">Target daily food budget</span>
            <span className="text-lime font-semibold">₹{dailyBudgetInr} / day</span>
          </div>
          <input
            type="range"
            aria-label="Daily food budget in rupees"
            min="100"
            max="350"
            step="10"
            value={dailyBudgetInr}
            onChange={(e) => onChangeDailyBudget(Number(e.target.value))}
            className="w-full accent-lime cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[10px] text-clinical-white/45">
            <span>₹100</span>
            <span>₹200</span>
            <span>₹350</span>
          </div>
        </div>

        <div className="sm:col-span-5 rounded-xl border border-clinical-white/10 bg-forest-night/75 p-3.5 font-mono text-xs">
          <span className="block text-[10px] uppercase text-clinical-white/55">
            {isIndiaOrUnset
              ? 'Selected Day Illustrative Cost'
              : `Budget Focus (${countryContext.currencyCode})`}
          </span>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-base font-semibold text-clinical-white">
              {isIndiaOrUnset
                ? `~₹${currentDayCostInr}`
                : `${countryContext.currencySymbol} Low-cost tier`}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] ${
                withinBudget
                  ? 'bg-lime/20 text-lime'
                  : 'bg-turmeric/20 text-turmeric'
              }`}
            >
              {withinBudget ? 'Within budget' : 'Above target — try Swap'}
            </span>
          </div>
          {!isIndiaOrUnset && (
            <p className="mt-1 text-[10px] text-clinical-white/55">
              Illustrative cost tier only — local prices vary by city &amp; store.
            </p>
          )}
        </div>
      </div>

      {/* Budget Staple Highlights */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {budgetFriendlyMeals.map((meal) => (
          <button
            key={meal.id}
            type="button"
            onClick={() => onOpenRecipe(meal)}
            className="nc-focus-ring-dark flex flex-col justify-between rounded-2xl border border-clinical-white/12 bg-dark-surface/70 p-4 text-left hover:border-lime/55 transition-colors cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="text-lime">
                  {formatIllustrativeMealCost(meal, countryContext.countryCode)}
                </span>
                <span className="text-clinical-white/55">
                  {meal.prepTimeMinutes} min · {meal.calories} kcal
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-base font-medium text-clinical-white">
                {meal.name}
              </h3>
              {meal.affordableAlternatives?.[0] && (
                <p className="mt-1.5 text-xs leading-relaxed text-clinical-white/65">
                  Tip: {meal.affordableAlternatives[0]}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
