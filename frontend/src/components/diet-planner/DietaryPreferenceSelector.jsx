import { AlertTriangle, RotateCcw } from 'lucide-react'
import {
  BUDGET_OPTIONS,
  COOKING_TIME_OPTIONS,
  FOOD_PREFERENCE_OPTIONS,
  LIFESTYLE_OPTIONS,
  REGIONAL_PREFERENCE_OPTIONS,
  RESTRICTION_OPTIONS,
} from '../../data/mealIngredients'

export function DietaryPreferenceSelector({
  preferences,
  rememberOnDevice,
  onToggleRemember,
  onChangePref,
  onToggleRestriction,
  onResetAll,
}) {
  return (
    <section
      aria-labelledby="dp-prefs-heading"
      className="rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 text-forest-night space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-forest-night/10 pb-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            Tailor Your Plate
          </span>
          <h2
            id="dp-prefs-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night"
          >
            Dietary &amp; Lifestyle Preferences
          </h2>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="nc-focus-ring inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-forest-night/16 bg-paper px-4 py-2 font-mono text-xs text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Planner</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Food Preference & Restrictions */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <span className="block font-mono text-[11px] uppercase tracking-wider text-leaf">
              Food Preference
            </span>
            <div
              role="radiogroup"
              aria-label="Food preference"
              className="mt-2 grid grid-cols-2 gap-2"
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
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <span className="block font-mono text-[11px] uppercase tracking-wider text-leaf">
              Dietary Restrictions &amp; Allergies
            </span>
            <div
              role="group"
              aria-label="Dietary restrictions"
              className="mt-2 flex flex-wrap gap-2"
            >
              {RESTRICTION_OPTIONS.map((opt) => {
                const active = preferences.restrictions.includes(opt.id)
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onToggleRestriction(opt.id)}
                    className={`nc-focus-ring min-h-[42px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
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
              <label
                htmlFor="dp-custom-allergies"
                className="block text-xs font-medium text-forest-night/80"
              >
                Other allergies or ingredients to exclude{' '}
                <span className="text-forest-night/50">(comma-separated)</span>
              </label>
              <input
                id="dp-custom-allergies"
                type="text"
                placeholder="e.g. sesame, mushroom, brinjal"
                value={preferences.customAllergies}
                onChange={(e) => onChangePref('customAllergies', e.target.value)}
                className="nc-focus-ring mt-1.5 min-h-[44px] w-full rounded-xl border border-forest-night/16 bg-paper/60 px-3.5 text-xs text-forest-night placeholder:text-forest-night/45"
              />
            </div>

            <p className="mt-2 flex items-start gap-2 rounded-xl border border-turmeric/35 bg-turmeric/10 p-2.5 text-[11px] leading-relaxed text-forest-night/80">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-chilli" />
              <span>
                Never assume missing allergy information means an absence of allergens—always verify packaged ingredient labels and home-kitchen cross-contact.
              </span>
            </p>
          </div>
        </div>

        {/* Right: Lifestyle, Meal Cuisine, Budget & Prep Time */}
        <div className="lg:col-span-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="dp-lifestyle"
                className="block font-mono text-[11px] uppercase tracking-wider text-leaf"
              >
                Lifestyle
              </label>
              <select
                id="dp-lifestyle"
                value={preferences.lifestyle}
                onChange={(e) => {
                  const val = e.target.value
                  onChangePref('lifestyle', val)
                  if (val === 'student') {
                    onChangePref('studentMode', true)
                  }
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

            <div>
              <label
                htmlFor="dp-cuisine"
                className="block font-mono text-[11px] uppercase tracking-wider text-leaf"
              >
                Meal Preference
              </label>
              <select
                id="dp-cuisine"
                value={preferences.mealPreference}
                onChange={(e) => onChangePref('mealPreference', e.target.value)}
                className="nc-focus-ring mt-1.5 min-h-[44px] w-full rounded-xl border border-forest-night/16 bg-paper/65 px-3 text-xs font-medium text-forest-night"
              >
                {REGIONAL_PREFERENCE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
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
                Budget
              </label>
              <select
                id="dp-budget"
                value={preferences.budget}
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
                Cooking Time
              </label>
              <select
                id="dp-cook-time"
                value={preferences.cookingTime}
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
          </div>

          {/* Opt-in preference persistence */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-forest-night/10 bg-paper/70 px-4 py-2.5">
            <label className="inline-flex min-h-[40px] items-center gap-2 text-xs text-forest-night/85 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberOnDevice}
                onChange={(e) => onToggleRemember(e.target.checked)}
                className="h-4 w-4 rounded border-forest-night/30 accent-leaf cursor-pointer"
              />
              <span>Remember my planner preferences on this device</span>
            </label>
            <span className="font-mono text-[10px] text-forest-night/55">
              {rememberOnDevice ? 'Opt-in saved locally' : 'Session only'}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
