import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  FOOD_PREFERENCE_OPTIONS,
  INTOLERANCE_OPTIONS,
  MEALS_PER_DAY_OPTIONS,
  RELIGIOUS_RESTRICTION_OPTIONS,
  RESTRICTION_OPTIONS,
} from '../../../data/mealIngredients'
import { CAUTION_CONDITIONS } from '../../../data/planner/nutritionTargetConfig'
import { useGlobalUser } from '../../../hooks/useGlobalUser'
import { useSmartPlanner } from '../../../hooks/useSmartPlanner'

const CUISINE_CHIPS = [
  'indian',
  'asian',
  'mediterranean',
  'american',
  'european',
  'latin_american',
  'middle_eastern',
  'african',
]

export function PlannerSettingsDrawer({ open, onClose }) {
  const { t } = useTranslation(['diet', 'common'])
  const {
    globalUserProfile,
    countryContext,
    regionalFoodPreferences,
    setRegionalFoodPreferences,
    rememberOnDevice,
    setRememberOnDevice,
  } = useGlobalUser()
  const { plannerSettings, updateSettings, resetPlannerOnly } = useSmartPlanner()

  const [avoidInput, setAvoidInput] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const togglePrefList = (field, id) => {
    const existing = regionalFoodPreferences[field] || []
    const next = existing.includes(id)
      ? existing.filter((x) => x !== id)
      : [...existing, id]
    setRegionalFoodPreferences({ ...regionalFoodPreferences, [field]: next })
  }

  const toggleSettingList = (field, id) => {
    const existing = plannerSettings[field] || []
    const next = existing.includes(id)
      ? existing.filter((x) => x !== id)
      : [...existing, id]
    const patch = { [field]: next }
    if (field === 'preferredCuisines') {
      patch.preferredCuisinesSource = 'user'
    }
    updateSettings(patch)
  }

  const handleAddDisliked = (e) => {
    e.preventDefault()
    const clean = avoidInput.trim().toLowerCase()
    if (!clean) return
    const existing = plannerSettings.dislikedIngredients || []
    if (!existing.includes(clean)) {
      updateSettings({ dislikedIngredients: [...existing, clean] })
    }
    setAvoidInput('')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-night/75 p-0 backdrop-blur-xs sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nc-planner-settings-heading"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-clinical-white/15 bg-paper text-forest-night shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-clinical-white/12 bg-forest-night px-5 py-4 text-clinical-white">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4.5 w-4.5 text-lime" />
            <h2
              id="nc-planner-settings-heading"
              className="font-display text-xl font-semibold"
            >
              {t('diet:smartPlanner.settings.heading')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('diet:foodExplorer.actions.close')}
            className="nc-focus-ring-dark inline-flex h-11 w-11 items-center justify-center rounded-full border border-clinical-white/20 text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Global Profile Link Banner (never duplicated) */}
          <div className="rounded-2xl border border-leaf/20 bg-sage-mist/75 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-leaf">
                {t('diet:smartPlanner.settings.syncedProfileLabel')}
              </p>
              <p className="text-xs text-forest-night/80">
                {globalUserProfile.age ? `${globalUserProfile.age} yrs` : 'Age unset'} ·{' '}
                {countryContext.flag} {countryContext.countryName || 'Country unset'} ·{' '}
                {t(`diet:smartPlanner.goals.${globalUserProfile.goal || 'maintain'}`)}
              </p>
            </div>
            <Link
              to="/journey"
              onClick={onClose}
              className="nc-focus-ring inline-flex min-h-[40px] items-center gap-1 rounded-full bg-forest-night px-3.5 py-1.5 text-xs font-semibold text-lime hover:bg-leaf hover:text-clinical-white"
            >
              <span>{t('diet:smartPlanner.settings.editGlobalProfile')}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Diet Preference & Allergies (writes directly to GlobalUserContext regionalFoodPreferences) */}
          <div className="space-y-4 rounded-2xl border border-forest-night/12 bg-clinical-white p-4">
            <h3 className="font-display text-base font-semibold text-forest-night">
              {t('diet:prefs.dietLabel')} &amp; {t('diet:prefs.allergiesLabel')}
            </h3>

            <div className="flex flex-wrap gap-2">
              {FOOD_PREFERENCE_OPTIONS.map((opt) => {
                const active = regionalFoodPreferences.foodPreference === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setRegionalFoodPreferences({
                        ...regionalFoodPreferences,
                        foodPreference: opt.id,
                        foodPreferenceSource: 'user',
                      })
                    }
                    className={`nc-focus-ring min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'border-forest-night bg-forest-night text-lime'
                        : 'border-forest-night/16 bg-paper text-forest-night hover:border-leaf'
                    }`}
                  >
                    {t(`diet:prefs.diets.${opt.id}`, { defaultValue: opt.label })}
                  </button>
                )
              })}
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-forest-night/65">
                {t('diet:prefs.allergiesLabel')}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {RESTRICTION_OPTIONS.map((r) => {
                  const active = (regionalFoodPreferences.restrictions || []).includes(r.id)
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => togglePrefList('restrictions', r.id)}
                      className={`nc-focus-ring min-h-[38px] rounded-xl border px-3 py-1 text-xs cursor-pointer ${
                        active
                          ? 'border-chilli bg-chilli/12 font-semibold text-chilli'
                          : 'border-forest-night/15 bg-paper text-forest-night/80'
                      }`}
                    >
                      {r.label}
                    </button>
                  )
                })}
                {INTOLERANCE_OPTIONS.filter((i) => i.id === 'legume-light').map((i) => {
                  const active = (regionalFoodPreferences.intolerances || []).includes(i.id)
                  return (
                    <button
                      key={i.id}
                      type="button"
                      onClick={() => togglePrefList('intolerances', i.id)}
                      className={`nc-focus-ring min-h-[38px] rounded-xl border px-3 py-1 text-xs cursor-pointer ${
                        active
                          ? 'border-chilli bg-chilli/12 font-semibold text-chilli'
                          : 'border-forest-night/15 bg-paper text-forest-night/80'
                      }`}
                    >
                      {i.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nc-settings-custom-allergies"
                  className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/65 mb-1"
                >
                  {t('diet:prefs.customAllergiesLabel')}
                </label>
                <input
                  id="nc-settings-custom-allergies"
                  type="text"
                  placeholder="e.g. egg, mustard, kiwi"
                  value={regionalFoodPreferences.customAllergies || ''}
                  onChange={(e) =>
                    setRegionalFoodPreferences({
                      ...regionalFoodPreferences,
                      customAllergies: e.target.value,
                    })
                  }
                  className="nc-focus-ring min-h-[42px] w-full rounded-xl border border-forest-night/16 bg-paper px-3 text-xs text-forest-night"
                />
              </div>

              <div>
                <label
                  htmlFor="nc-settings-religious"
                  className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/65 mb-1"
                >
                  {t('diet:prefs.religiousLabel')}
                </label>
                <select
                  id="nc-settings-religious"
                  value={regionalFoodPreferences.religiousRestrictions || ''}
                  onChange={(e) =>
                    setRegionalFoodPreferences({
                      ...regionalFoodPreferences,
                      religiousRestrictions: e.target.value,
                    })
                  }
                  className="nc-focus-ring min-h-[42px] w-full rounded-xl border border-forest-night/16 bg-paper px-3 text-xs text-forest-night"
                >
                  {RELIGIOUS_RESTRICTION_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Planner-Only Settings */}
          <div className="space-y-4 rounded-2xl border border-forest-night/12 bg-clinical-white p-4">
            <h3 className="font-display text-base font-semibold text-forest-night">
              {t('diet:smartPlanner.settings.plannerPrefsHeading')}
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="nc-settings-prep-cap"
                  className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/65 mb-1"
                >
                  {t('diet:smartPlanner.settings.maxPrepLabel')}
                </label>
                <select
                  id="nc-settings-prep-cap"
                  value={plannerSettings.maxPrepMinutes || ''}
                  onChange={(e) =>
                    updateSettings({
                      maxPrepMinutes: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="nc-focus-ring min-h-[42px] w-full rounded-xl border border-forest-night/16 bg-paper px-3 text-xs text-forest-night"
                >
                  <option value="">{t('diet:smartPlanner.settings.prepFlexible')}</option>
                  <option value="15">≤ 15 min</option>
                  <option value="20">≤ 20 min</option>
                  <option value="30">≤ 30 min</option>
                  <option value="45">≤ 45 min</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="nc-settings-cuisine-mix"
                  className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/65 mb-1"
                >
                  {t('diet:smartPlanner.settings.cuisineMixLabel')}
                </label>
                <select
                  id="nc-settings-cuisine-mix"
                  value={plannerSettings.cuisineMix || 'mixed'}
                  onChange={(e) => {
                    const nextMix = e.target.value
                    updateSettings({
                      cuisineMix: nextMix,
                      cuisineMixSource: 'user',
                    })
                    const mappedMealPref =
                      nextMix === 'mostly_local'
                        ? 'local'
                        : nextMix === 'mostly_international'
                          ? 'international'
                          : 'mixed'
                    setRegionalFoodPreferences({
                      ...regionalFoodPreferences,
                      mealPreference: mappedMealPref,
                      mealPreferenceSource: 'user',
                    })
                  }}
                  className="nc-focus-ring min-h-[42px] w-full rounded-xl border border-forest-night/16 bg-paper px-3 text-xs text-forest-night"
                >
                  <option value="mostly_local">
                    {t('diet:smartPlanner.settings.mixMostlyLocal')}
                  </option>
                  <option value="mixed">{t('diet:smartPlanner.settings.mixBalanced')}</option>
                  <option value="mostly_international">
                    {t('diet:smartPlanner.settings.mixMostlyIntl')}
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="nc-settings-meals-per-day"
                  className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/65 mb-1"
                >
                  {t('diet:prefs.mealsPerDayLabel')}
                </label>
                <select
                  id="nc-settings-meals-per-day"
                  value={regionalFoodPreferences.mealsPerDay || 4}
                  onChange={(e) =>
                    setRegionalFoodPreferences({
                      ...regionalFoodPreferences,
                      mealsPerDay: Number(e.target.value),
                    })
                  }
                  className="nc-focus-ring min-h-[42px] w-full rounded-xl border border-forest-night/16 bg-paper px-3 text-xs text-forest-night"
                >
                  {MEALS_PER_DAY_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Preferred Cuisines */}
            <div className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/65">
                {t('diet:smartPlanner.settings.preferredCuisinesLabel')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CUISINE_CHIPS.map((c) => {
                  const active = (plannerSettings.preferredCuisines || []).includes(c)
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleSettingList('preferredCuisines', c)}
                      className={`nc-focus-ring min-h-[36px] rounded-full border px-3 text-xs cursor-pointer ${
                        active
                          ? 'border-leaf bg-mint font-semibold text-leaf'
                          : 'border-forest-night/14 bg-paper text-forest-night/75'
                      }`}
                    >
                      {t(`diet:prefs.cuisines.${c}`, { defaultValue: c })}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Disliked Ingredients */}
            <form onSubmit={handleAddDisliked} className="space-y-2">
              <label
                htmlFor="nc-disliked-input"
                className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/65"
              >
                {t('diet:smartPlanner.settings.dislikedLabel')}
              </label>
              <div className="flex gap-2">
                <input
                  id="nc-disliked-input"
                  type="text"
                  placeholder="e.g. mushrooms, okra, tofu"
                  value={avoidInput}
                  onChange={(e) => setAvoidInput(e.target.value)}
                  className="nc-focus-ring min-h-[42px] flex-1 rounded-xl border border-forest-night/16 bg-paper px-3 text-xs text-forest-night"
                />
                <button
                  type="submit"
                  className="nc-focus-ring inline-flex min-h-[42px] items-center gap-1 rounded-xl bg-leaf px-3.5 text-xs font-semibold text-clinical-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
              {(plannerSettings.dislikedIngredients || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {plannerSettings.dislikedIngredients.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 rounded-full border border-forest-night/16 bg-paper px-2.5 py-1 text-xs"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => toggleSettingList('dislikedIngredients', item)}
                        aria-label={`Remove ${item}`}
                        className="text-forest-night/60 hover:text-chilli cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </form>

            {/* Cautious Guidance Flags */}
            <div className="space-y-1.5 pt-1">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/65">
                {t('diet:smartPlanner.settings.cautionFlagsLabel')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CAUTION_CONDITIONS.map((cond) => {
                  const active = (plannerSettings.cautionFlags || []).includes(cond)
                  return (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => toggleSettingList('cautionFlags', cond)}
                      className={`nc-focus-ring min-h-[38px] rounded-xl border px-3 text-xs cursor-pointer ${
                        active
                          ? 'border-turmeric bg-turmeric/15 font-semibold text-forest-night'
                          : 'border-forest-night/14 bg-paper text-forest-night/75'
                      }`}
                    >
                      {t(`diet:smartPlanner.cautions.${cond}`, { defaultValue: cond })}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Wellbeing & Behavior Toggles */}
            <div className="space-y-2.5 border-t border-forest-night/10 pt-3 text-xs">
              <label className="flex min-h-[40px] items-center justify-between gap-3 cursor-pointer">
                <span>{t('diet:smartPlanner.settings.hideCaloriesLabel')}</span>
                <input
                  type="checkbox"
                  checked={Boolean(plannerSettings.hideCalories)}
                  onChange={(e) => updateSettings({ hideCalories: e.target.checked })}
                  className="h-4.5 w-4.5 accent-leaf"
                />
              </label>

              <label className="flex min-h-[40px] items-center justify-between gap-3 cursor-pointer">
                <span>{t('diet:smartPlanner.settings.allowRepeatsLabel')}</span>
                <input
                  type="checkbox"
                  checked={Boolean(plannerSettings.allowRepeatsOptIn)}
                  onChange={(e) => updateSettings({ allowRepeatsOptIn: e.target.checked })}
                  className="h-4.5 w-4.5 accent-leaf"
                />
              </label>

              <label className="flex min-h-[40px] items-center justify-between gap-3 cursor-pointer">
                <span>{t('diet:smartPlanner.settings.rememberOnDeviceLabel')}</span>
                <input
                  type="checkbox"
                  checked={Boolean(rememberOnDevice)}
                  onChange={(e) => setRememberOnDevice(e.target.checked)}
                  className="h-4.5 w-4.5 accent-leaf"
                />
              </label>
            </div>
          </div>

          {/* Safe Planner Reset */}
          <div className="rounded-2xl border border-forest-night/12 bg-clinical-white p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-forest-night/75">
              {t('diet:smartPlanner.settings.resetHint')}
            </span>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="nc-focus-ring inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-chilli/40 px-3.5 text-xs font-medium text-chilli hover:bg-chilli/10 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t('diet:smartPlanner.settings.resetButton')}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-chilli" />
                <button
                  type="button"
                  onClick={() => {
                    resetPlannerOnly()
                    setConfirmReset(false)
                    onClose()
                  }}
                  className="nc-focus-ring min-h-[40px] rounded-full bg-chilli px-3.5 text-xs font-semibold text-clinical-white cursor-pointer"
                >
                  {t('diet:smartPlanner.settings.confirmReset')}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="nc-focus-ring min-h-[40px] rounded-full border border-forest-night/18 px-3 text-xs cursor-pointer"
                >
                  {t('diet:smartPlanner.actions.cancel')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
