import { useState } from 'react'
import { INDIAN_MEALS } from '../../data/indianMeals'
import { isMealSafeForPreferences } from '../../utils/mealFiltering'

const CUISINE_TABS = [
  { id: 'south', label: 'South Indian' },
  { id: 'north', label: 'North Indian' },
  { id: 'mixed', label: 'Mixed Indian' },
]

export function RegionalFoodExplorer({
  preferences,
  onSelectRegionForPlan,
  onOpenRecipe,
}) {
  const [activeRegion, setActiveRegion] = useState('south')

  const matchingMeals = INDIAN_MEALS.filter((meal) => {
    if (!isMealSafeForPreferences(meal, preferences)) return false
    if (activeRegion === 'mixed') return true
    return meal.cuisine === activeRegion
  }).slice(0, 6)

  return (
    <section
      aria-labelledby="dp-regional-heading"
      className="rounded-3xl border border-forest-night/12 bg-sage-mist/65 p-5 sm:p-7 text-forest-night space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            Regional Food Explorer
          </span>
          <h2
            id="dp-regional-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl"
          >
            Meals across Indian kitchens.
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-forest-night/74">
            Both South Indian and North Indian traditions offer balanced grains, pulses, greens, and fermented foods—neither region is healthier than the other.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectRegionForPlan(activeRegion)}
          className="nc-focus-ring w-fit min-h-[42px] rounded-full bg-leaf px-4 py-2 font-mono text-xs font-medium text-clinical-white hover:bg-forest-night transition-colors cursor-pointer"
        >
          Apply {CUISINE_TABS.find((t) => t.id === activeRegion)?.label} to Plan
        </button>
      </div>

      <div role="tablist" aria-label="Regional Indian cuisine" className="flex flex-wrap gap-2">
        {CUISINE_TABS.map((tab) => {
          const isSelected = activeRegion === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveRegion(tab.id)}
              className={`nc-focus-ring min-h-[42px] rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                isSelected
                  ? 'border-leaf bg-leaf text-clinical-white'
                  : 'border-forest-night/14 bg-clinical-white text-forest-night hover:border-leaf/45'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {matchingMeals.map((meal) => (
          <button
            key={meal.id}
            type="button"
            onClick={() => onOpenRecipe(meal)}
            className="nc-focus-ring rounded-2xl border border-forest-night/12 bg-clinical-white p-4 text-left hover:border-leaf/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between font-mono text-[11px] text-leaf">
              <span className="uppercase">{meal.category}</span>
              <span>~{meal.calories} kcal</span>
            </div>
            <h3 className="mt-1 font-display text-base font-medium text-forest-night">
              {meal.name}
            </h3>
            <p className="mt-1 font-mono text-[11px] text-forest-night/65">
              Protein {meal.protein}g · Carbs {meal.carbs}g · Fat {meal.fat}g
            </p>
          </button>
        ))}
      </div>
    </section>
  )
}
