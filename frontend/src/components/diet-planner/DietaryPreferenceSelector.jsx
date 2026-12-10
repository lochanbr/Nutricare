import { AlertTriangle, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  BUDGET_OPTIONS,
  COOKING_TIME_OPTIONS,
  CUISINE_PREFERENCE_OPTIONS,
  FOOD_PREFERENCE_OPTIONS,
  INTOLERANCE_OPTIONS,
  LIFESTYLE_OPTIONS,
  MEALS_PER_DAY_OPTIONS,
  RELIGIOUS_RESTRICTION_OPTIONS,
  RESTRICTION_OPTIONS,
} from '../../data/mealIngredients'
import { useGlobalUser } from '../../hooks/useGlobalUser'

const MULTI_SELECT_CUISINES = CUISINE_PREFERENCE_OPTIONS.filter(
  (c) => c.id !== 'local' && c.id !== 'international' && c.id !== 'custom',
)

export function DietaryPreferenceSelector({
  preferences,
  rememberOnDevice,
  onToggleRemember,
  onChangePref,
  onToggleRestriction,
  onToggleIntolerance,
  onToggleCustomCuisine,
  onResetAll,
}) {
  const { t } = useTranslation(['diet', 'common'])
  const { countryContext } = useGlobalUser()
  const activeCustomCuisines = Array.isArray(preferences.customCuisines)
    ? preferences.customCuisines
    : []

  return (
    <section
      aria-labelledby="dp-prefs-heading"
      className="rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 text-forest-night space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-forest-night/10 pb-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            {t('diet:prefs.eyebrow')}
          </span>
          <h2
            id="dp-prefs-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night"
          >
            {t('diet:prefs.heading')}
          </h2>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-forest-night/16 bg-paper px-4 py-2 font-mono text-xs text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{t('diet:prefs.resetPlanner')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Diet Type, Allergies, Intolerances & Religious/Personal Restrictions */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <span className="block font-mono text-[11px] uppercase tracking-wider text-leaf">
              {t('diet:prefs.dietLabel')}
            </span>
            <div
              role="radiogroup"
              aria-label={t('diet:prefs.dietLabel')}
              className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2"
            >
              {FOOD_PREFERENCE_OPTIONS.map((opt) => {
                const selected = preferences.foodPreference === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChangePref('foodPreference', opt.id)}
                    className={`nc-focus-ring min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'border-leaf bg-leaf text-clinical-white'
                        : 'border-forest-night/14 bg-paper/70 text-forest-night hover:border-leaf/45'
                    }`}
                  >
                    {t(`diet:prefs.diets.${opt.id}`, { defaultValue: opt.label })}
                  </button>
                )
              })}
            </div>

            {preferences.foodPreference === 'other' && (
              <div className="mt-2.5">
                <label
                  htmlFor="dp-other-diet"
                  className="block text-xs font-medium text-forest-night/80"
                >
                  Optional preference note{' '}
                  <span className="text-forest-night/50">
                    (e.g. avoid spicy tomato, no dairy)
                  </span>
                </label>
                <input
                  id="dp-other-diet"
                  type="text"
                  placeholder="Describe your custom dietary preference"
                  value={preferences.customFoodPreference || ''}
                  onChange={(e) => onChangePref('customFoodPreference', e.target.value)}
                  className="nc-focus-ring mt-1 min-h-[44px] w-full rounded-xl border border-forest-night/16 bg-paper/60 px-3.5 text-xs text-forest-night"
                />
              </div>
            )}
          </div>

          <div>
            <span className="block font-mono text-[11px] uppercase tracking-wider text-leaf">
              Food Allergies &amp; Excluded Ingredients
            </span>
            <div
              role="group"
              aria-label="Food allergies"
              className="mt-2 flex flex-wrap gap-2"
            >
              {RESTRICTION_OPTIONS.map((opt) => {
                const active = (preferences.restrictions || []).includes(opt.id)
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onToggleRestriction(opt.id)}
                    className={`nc-focus-ring min-h-[44px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-leaf bg-mint text-leaf font-semibold'
                        : 'border-forest-night/14 bg-paper/65 text-forest-night/80 hover:border-leaf/45'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>

            <div className="mt-3">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-leaf">
                Food Intolerances
              </span>
              <div
                role="group"
                aria-label="Food intolerances"
                className="mt-2 flex flex-wrap gap-2"
              >
                {INTOLERANCE_OPTIONS.map((opt) => {
                  const active = (preferences.intolerances || []).includes(opt.id)
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onToggleIntolerance(opt.id)}
                      className={`nc-focus-ring min-h-[44px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-leaf bg-mint text-leaf font-semibold'
                          : 'border-forest-night/14 bg-paper/65 text-forest-night/80 hover:border-leaf/45'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-3">
              <label
                htmlFor="dp-custom-allergies"
                className="block text-xs font-medium text-forest-night/80"
              >
                Additional allergies or avoided ingredients{' '}
                <span className="text-forest-night/50">(comma-separated)</span>
              </label>
              <input
                id="dp-custom-allergies"
                type="text"
                placeholder="e.g. sesame, avocado, mushroom, egg"
                value={preferences.customAllergies || ''}
                onChange={(e) => onChangePref('customAllergies', e.target.value)}
                className="nc-focus-ring mt-1.5 min-h-[44px] w-full rounded-xl border border-forest-night/16 bg-paper/60 px-3.5 text-xs text-forest-night placeholder:text-forest-night/45"
              />
            </div>

            <p className="mt-2.5 flex items-start gap-2 rounded-xl border border-turmeric/35 bg-turmeric/10 p-2.5 text-[11px] leading-relaxed text-forest-night/80">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-chilli" />
              <span>
                Declared allergies and intolerances strictly exclude matching recipes. Always double-check packaged labels and kitchen cross-contact before eating.
              </span>
            </p>
          </div>
        </div>

        {/* Right: Cuisine Culture, Religious Restrictions, Budget, Prep Time & Meals/Day */}
        <div className="lg:col-span-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="dp-cuisine"
                className="block font-mono text-[11px] uppercase tracking-wider text-leaf"
              >
                Cuisine Preference
              </label>
              <select
                id="dp-cuisine"
                value={preferences.mealPreference || 'local'}
                onChange={(e) => onChangePref('mealPreference', e.target.value)}
                className="nc-focus-ring mt-1.5 min-h-[44px] w-full rounded-xl border border-forest-night/16 bg-paper/65 px-3 text-xs font-medium text-forest-night"
              >
                {CUISINE_PREFERENCE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.id === 'local' && countryContext.isCountrySelected
                      ? `Local (${countryContext.countryName})`
                      : opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dp-religious"
                className="block font-mono text-[11px] uppercase tracking-wider text-leaf"
              >
                Religious / Personal Filter (Optional)
              </label>
              <select
                id="dp-religious"
                value={preferences.religiousRestrictions || ''}
                onChange={(e) => onChangePref('religiousRestrictions', e.target.value)}
                className="nc-focus-ring mt-1.5 min-h-[44px] w-full rounded-xl border border-forest-night/16 bg-paper/65 px-3 text-xs font-medium text-forest-night"
              >
                {RELIGIOUS_RESTRICTION_OPTIONS.map((opt) => (
                  <option key={opt.id || 'none'} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dp-budget"
                className="block font-mono text-[11px] uppercase tracking-wider text-leaf"
              >
                Budget Tier ({countryContext.currencyCode})
              </label>
              <select
                id="dp-budget"
                value={preferences.budget === 'budget' ? 'low' : preferences.budget || 'moderate'}
                onChange={(e) => onChangePref('budget', e.target.value)}
                className="nc-focus-ring mt-1.5 min-h-[44px] w-full rounded-xl border border-forest-night/16 bg-paper/65 px-3 text-xs font-medium text-forest-night"
              >
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dp-cook-time"
                className="block font-mono text-[11px] uppercase tracking-wider text-leaf"
              >
                Available Cooking Time
              </label>
              <select
                id="dp-cook-time"
                value={preferences.cookingTime || '30'}
                onChange={(e) => onChangePref('cookingTime', e.target.value)}
                className="nc-focus-ring mt-1.5 min-h-[44px] w-full rounded-xl border border-forest-night/16 bg-paper/65 px-3 text-xs font-medium text-forest-night"
              >
                {COOKING_TIME_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dp-meals-per-day"
                className="block font-mono text-[11px] uppercase tracking-wider text-leaf"
              >
                Meals Per Day
              </label>
              <select
                id="dp-meals-per-day"
                value={Number(preferences.mealsPerDay) || 4}
                onChange={(e) => onChangePref('mealsPerDay', Number(e.target.value))}
                className="nc-focus-ring mt-1.5 min-h-[44px] w-full rounded-xl border border-forest-night/16 bg-paper/65 px-3 text-xs font-medium text-forest-night"
              >
                {MEALS_PER_DAY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dp-lifestyle"
                className="block font-mono text-[11px] uppercase tracking-wider text-leaf"
              >
                Daily Rhythm
              </label>
              <select
                id="dp-lifestyle"
                value={preferences.lifestyle || 'working'}
                onChange={(e) => {
                  const val = e.target.value
                  onChangePref('lifestyle', val)
                }}
                className="nc-focus-ring mt-1.5 min-h-[44px] w-full rounded-xl border border-forest-night/16 bg-paper/65 px-3 text-xs font-medium text-forest-night"
              >
                {LIFESTYLE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {preferences.mealPreference === 'custom' && (
            <div className="rounded-2xl border border-forest-night/12 bg-paper/60 p-3.5 space-y-2">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-leaf">
                Custom Cuisine Selection (Choose one or more)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {MULTI_SELECT_CUISINES.map((c) => {
                  const active = activeCustomCuisines.includes(c.id)
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onToggleCustomCuisine(c.id)}
                      className={`nc-focus-ring min-h-[38px] rounded-full border px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                        active
                          ? 'border-leaf bg-leaf text-clinical-white'
                          : 'border-forest-night/14 bg-clinical-white text-forest-night hover:border-leaf/45'
                      }`}
                    >
                      {c.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Opt-in preference persistence */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-forest-night/10 bg-paper/70 px-4 py-2.5">
            <label className="inline-flex min-h-[44px] items-center gap-2 text-xs text-forest-night/85 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberOnDevice}
                onChange={(e) => onToggleRemember(e.target.checked)}
                className="h-4 w-4 rounded border-forest-night/30 accent-leaf cursor-pointer"
              />
              <span>{t('common:privacy.rememberOnDevice')}</span>
            </label>
            <span className="font-mono text-[10px] text-forest-night/55">
              {rememberOnDevice ? t('common:privacy.optInSaved') : t('common:privacy.sessionOnly')}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
