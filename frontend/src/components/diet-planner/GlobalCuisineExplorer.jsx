import { useState } from 'react'
import { Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { GLOBAL_MEALS } from '../../data/globalMeals'
import { MEAL_IMAGES } from '../../data/mealImages'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { isMealSafeForPreferences, matchesCuisinePreference } from '../../utils/mealFiltering'

const EXPLORER_TABS = [
  { id: 'local', label: 'Local Highlights' },
  { id: 'international', label: 'All Global' },
  { id: 'mediterranean', label: 'Mediterranean' },
  { id: 'asian', label: 'Asian' },
  { id: 'european', label: 'European' },
  { id: 'american', label: 'American' },
  { id: 'middle_eastern', label: 'Middle Eastern' },
  { id: 'african', label: 'African' },
  { id: 'latin_american', label: 'Latin American' },
  { id: 'indian', label: 'Indian' },
]

export function GlobalCuisineExplorer({
  preferences,
  onSelectCuisineForPlan,
  onOpenRecipe,
}) {
  const { t } = useTranslation(['diet', 'common'])
  const { countryContext } = useGlobalUser()
  const [activeCuisine, setActiveCuisine] = useState('international')

  const filteredMeals = GLOBAL_MEALS.filter((meal) => {
    if (!isMealSafeForPreferences(meal, preferences)) return false
    if (activeCuisine === 'international') return true
    if (activeCuisine === 'local') {
      return matchesCuisinePreference(
        meal,
        { ...preferences, mealPreference: 'local' },
        countryContext,
      )
    }
    return meal.globalCuisine === activeCuisine || meal.cuisine === activeCuisine
  }).slice(0, 6)

  const activeTabObj = EXPLORER_TABS.find((t) => t.id === activeCuisine)

  return (
    <section
      aria-labelledby="dp-cuisine-explorer-heading"
      className="rounded-3xl border border-forest-night/12 bg-sage-mist/65 p-5 sm:p-7 text-forest-night space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            <Globe className="h-3.5 w-3.5" />
            <span>{t('diet:cuisineExplorer.eyebrow')}</span>
          </span>
          <h2
            id="dp-cuisine-explorer-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl"
          >
            {t('diet:cuisineExplorer.heading')}
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-forest-night/74">
            Balanced meals exist across every culinary tradition. Browse dishes tailored to{' '}
            <strong>
              {countryContext.isCountrySelected ? countryContext.countryName : 'your region'}
            </strong>{' '}
            or apply any international cuisine style directly to your weekly plan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectCuisineForPlan(activeCuisine)}
          className="nc-focus-ring w-fit min-h-[44px] rounded-full bg-leaf px-4 py-2 font-mono text-xs font-medium text-clinical-white hover:bg-forest-night transition-colors cursor-pointer"
        >
          {t('diet:cuisineExplorer.useInPlan')}
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Global cuisine filter"
        className="flex flex-wrap gap-2"
      >
        {EXPLORER_TABS.map((tab) => {
          const isSelected = activeCuisine === tab.id
          const label =
            tab.id === 'local' && countryContext.isCountrySelected
              ? `${countryContext.flag} Local (${countryContext.countryName})`
              : tab.label
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveCuisine(tab.id)}
              className={`nc-focus-ring min-h-[42px] rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                isSelected
                  ? 'border-leaf bg-leaf text-clinical-white'
                  : 'border-forest-night/14 bg-clinical-white text-forest-night hover:border-leaf/45'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      {filteredMeals.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMeals.map((meal) => {
            const img = MEAL_IMAGES[meal.imageKey] || MEAL_IMAGES.balanced_thali
            return (
              <button
                key={meal.id}
                type="button"
                onClick={() => onOpenRecipe(meal)}
                className="nc-focus-ring group overflow-hidden rounded-2xl border border-forest-night/12 bg-clinical-white text-left hover:border-leaf/50 transition-colors cursor-pointer"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-paper">
                  <img
                    src={img.src}
                    alt={meal.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-forest-night/85 px-2.5 py-0.5 font-mono text-[10px] text-lime">
                    {meal.cuisineLabel || meal.globalCuisine}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between font-mono text-[11px] text-leaf">
                    <span className="uppercase">{meal.category}</span>
                    <span>~{meal.calories} kcal</span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-medium text-forest-night group-hover:text-leaf">
                    {meal.name}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-forest-night/65">
                    P {meal.protein}g · C {meal.carbs}g · F {meal.fat}g · Fibre {meal.fibre ?? 0}g
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-forest-night/12 bg-clinical-white p-5 text-xs text-forest-night/75">
          No sample dishes in {activeTabObj?.label} match all active diet and allergy filters right now. Try selecting All Global or adjusting an allergy restriction above.
        </div>
      )}
    </section>
  )
}
