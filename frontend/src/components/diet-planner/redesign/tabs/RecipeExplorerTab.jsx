import { useMemo, useState } from 'react'
import { AlertTriangle, Check, Clock, Eye, Plus, Search, ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DAYS_OF_WEEK } from '../../../../data/mealIngredients'
import { useGlobalUser } from '../../../../hooks/useGlobalUser'
import { useSmartPlanner } from '../../../../hooks/useSmartPlanner'
import { translateDayName } from '../../../../i18n/contentTranslator'
import { evaluateManualRecipeCandidate } from '../../../../services/planner/replacementEngine'
import { queryUnifiedRecipes } from '../../../../services/planner/recipeRepository'
import { getLocalizedRecipeContent } from '../../../../data/planner/recipeTranslations'
import { MealPhoto } from '../MealPhoto'
import { PlannerRecipeSheet } from '../PlannerRecipeSheet'

export function RecipeExplorerTab() {
  const { t, i18n } = useTranslation(['diet', 'common'])
  const { globalUserProfile, regionalFoodPreferences } = useGlobalUser()
  const { plan, recipes, plannerSettings, replaceSlotRecipe, activeDay } = useSmartPlanner()

  const [searchText, setSearchText] = useState('')
  const [slotFilter, setSlotFilter] = useState('')
  const [cuisineFilter, setCuisineFilter] = useState('')
  const [maxTimeFilter, setMaxTimeFilter] = useState('')
  const [safeOnly, setSafeOnly] = useState(true)
  const [activeRecipe, setActiveRecipe] = useState(null)
  const [visibleLimit, setVisibleLimit] = useState(48)
  const [addTargetSlot, setAddTargetSlot] = useState({ dayName: activeDay, slotId: 'lunch' })
  const [addedFeedback, setAddedFeedback] = useState('')

  const cuisines = useMemo(
    () => Array.from(new Set(recipes.map((r) => r.cuisine))).sort(),
    [recipes],
  )

  const filtered = useMemo(() => {
    const constraints = safeOnly
      ? {
          foodPreference: regionalFoodPreferences.foodPreference,
          restrictions: regionalFoodPreferences.restrictions,
          intolerances: regionalFoodPreferences.intolerances,
          customAllergies: regionalFoodPreferences.customAllergies,
          religiousRestrictions: regionalFoodPreferences.religiousRestrictions,
          dislikedIngredients: plannerSettings.dislikedIngredients,
          allowUnknownAllergens: plannerSettings.allowUnknownAllergens,
        }
      : null

    return queryUnifiedRecipes({
      slot: slotFilter || null,
      cuisine: cuisineFilter || null,
      maxTotalMinutes: maxTimeFilter ? Number(maxTimeFilter) : null,
      searchText,
      constraints,
      onlyAutoPlanEligible: true,
    })
  }, [
    safeOnly,
    regionalFoodPreferences,
    plannerSettings,
    slotFilter,
    cuisineFilter,
    maxTimeFilter,
    searchText,
  ])

  const hideCalories = Boolean(plannerSettings.hideCalories)

  const handleAddToPlan = (recipe) => {
    if (!plan) return
    const check = evaluateManualRecipeCandidate({
      recipe,
      slotId: addTargetSlot.slotId,
      plan,
      dayName: addTargetSlot.dayName,
      profile: globalUserProfile,
      preferences: regionalFoodPreferences,
      settings: plannerSettings,
    })
    if (!check.allowed) return

    replaceSlotRecipe({
      dayName: addTargetSlot.dayName,
      slotId: addTargetSlot.slotId,
      newRecipe: recipe,
      portionMultiplier: 1,
      keepLockState: false,
    })
    setAddedFeedback(
      `${recipe.name} -> ${addTargetSlot.dayName} (${addTargetSlot.slotId})`,
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
              {t('diet:smartPlanner.recipesTab.eyebrow', { count: recipes.length })}
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-forest-night">
              {t('diet:smartPlanner.recipesTab.heading')}
            </h2>
          </div>

          <label className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-leaf/25 bg-mint/60 px-4 py-1.5 text-xs font-medium text-forest-night cursor-pointer">
            <ShieldCheck className="h-4 w-4 text-leaf" />
            <span>{t('diet:smartPlanner.recipesTab.safeForMeToggle')}</span>
            <input
              type="checkbox"
              checked={safeOnly}
              onChange={(e) => setSafeOnly(e.target.checked)}
              className="h-4 w-4 accent-leaf"
            />
          </label>
        </div>

        {!safeOnly && (
          <p className="rounded-2xl border border-turmeric/45 bg-turmeric/15 px-4 py-2.5 text-xs text-forest-night">
            {t('diet:smartPlanner.recipesTab.allVisibleWarning')}
          </p>
        )}

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-forest-night/50" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t('diet:smartPlanner.recipesTab.searchPlaceholder')}
              className="nc-focus-ring min-h-[44px] w-full rounded-2xl border border-forest-night/16 bg-paper/75 pr-3 pl-10 text-xs text-forest-night"
            />
          </div>

          <select
            aria-label="Filter by slot"
            value={slotFilter}
            onChange={(e) => setSlotFilter(e.target.value)}
            className="nc-focus-ring lg:col-span-2 min-h-[44px] rounded-2xl border border-forest-night/16 bg-paper/75 px-3 text-xs text-forest-night"
          >
            <option value="">{t('diet:smartPlanner.recipesTab.allSlots')}</option>
            {['breakfast', 'lunch', 'snack', 'dinner'].map((s) => (
              <option key={s} value={s}>
                {t(`diet:dailyPlate.slots.${s}`)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by cuisine"
            value={cuisineFilter}
            onChange={(e) => setCuisineFilter(e.target.value)}
            className="nc-focus-ring lg:col-span-3 min-h-[44px] rounded-2xl border border-forest-night/16 bg-paper/75 px-3 text-xs text-forest-night"
          >
            <option value="">{t('diet:smartPlanner.recipesTab.allCuisines')}</option>
            {cuisines.map((c) => (
              <option key={c} value={c}>
                {t(`diet:prefs.cuisines.${c}`, { defaultValue: c })}
              </option>
            ))}
          </select>

          <select
            aria-label="Max cooking time"
            value={maxTimeFilter}
            onChange={(e) => setMaxTimeFilter(e.target.value)}
            className="nc-focus-ring lg:col-span-2 min-h-[44px] rounded-2xl border border-forest-night/16 bg-paper/75 px-3 text-xs text-forest-night"
          >
            <option value="">{t('diet:smartPlanner.settings.prepFlexible')}</option>
            <option value="15">≤ 15 min</option>
            <option value="20">≤ 20 min</option>
            <option value="30">≤ 30 min</option>
          </select>
        </div>

        {/* Target Day + Slot Selector when Plan Exists */}
        {plan && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-forest-night/12 bg-sage-mist/55 p-3 text-xs">
            <span className="font-mono text-[11px] uppercase tracking-wider text-forest-night/70">
              {t('diet:smartPlanner.recipesTab.targetSlotLabel')}:
            </span>
            <select
              aria-label="Target Day"
              value={addTargetSlot.dayName}
              onChange={(e) =>
                setAddTargetSlot((prev) => ({ ...prev, dayName: e.target.value }))
              }
              className="nc-focus-ring min-h-[38px] rounded-xl border border-forest-night/16 bg-clinical-white px-2.5 text-xs"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>
                  {translateDayName(d, t)}
                </option>
              ))}
            </select>
            <select
              aria-label="Target Slot"
              value={addTargetSlot.slotId}
              onChange={(e) =>
                setAddTargetSlot((prev) => ({ ...prev, slotId: e.target.value }))
              }
              className="nc-focus-ring min-h-[38px] rounded-xl border border-forest-night/16 bg-clinical-white px-2.5 text-xs"
            >
              {(plan.activeSlots || []).map((s) => (
                <option key={s} value={s}>
                  {t(`diet:dailyPlate.slots.${s}`)}
                </option>
              ))}
            </select>

            {addedFeedback && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-leaf">
                <Check className="h-3.5 w-3.5" /> {addedFeedback}
              </span>
            )}
          </div>
        )}

        <p className="font-mono text-xs text-forest-night/65">
          {filtered.length} {t('diet:smartPlanner.recipesTab.matchesWord')}
        </p>

        {/* Recipe Cards Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, visibleLimit).map((recipe) => {
            const evalCheck = plan
              ? evaluateManualRecipeCandidate({
                  recipe,
                  slotId: addTargetSlot.slotId,
                  plan,
                  dayName: addTargetSlot.dayName,
                  profile: globalUserProfile,
                  preferences: regionalFoodPreferences,
                  settings: plannerSettings,
                })
              : { allowed: true, hardReasons: [] }

            const localized = getLocalizedRecipeContent(recipe, i18n.language)
            const translatedName = localized.name
            const disp = recipe.nutrition?.perServingDisplay || {}

            return (
              <article
                key={recipe.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-forest-night/12 bg-paper/75"
              >
                <div>
                  <MealPhoto recipe={recipe} alt={translatedName} />
                  <div className="p-4 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-forest-night/65">
                      <span>{recipe.cuisineLabel}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="h-3 w-3" /> {recipe.totalTimeMinutes}m
                      </span>
                      {recipe.reviewStatus === 'drafted-needs-review' && (
                        <span className="rounded-md bg-sage-mist px-1.5 py-0.5 text-[10px]">
                          {t('diet:smartPlanner.card.draftedBadge')}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-base font-semibold text-forest-night">
                      {translatedName}
                    </h3>

                    {!hideCalories && (
                      <p className="font-mono text-xs text-forest-night/75">
                        {disp.energyKcal ?? '—'} kcal · P {disp.proteinG ?? '—'}g · C{' '}
                        {disp.carbsG ?? '—'}g · F {disp.fatG ?? '—'}g
                      </p>
                    )}

                    {!evalCheck.allowed && (
                      <p className="inline-flex items-center gap-1 text-[11px] font-medium text-chilli">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>{t('diet:smartPlanner.recipesTab.unsafeBadge')}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 border-t border-forest-night/10 bg-clinical-white p-3">
                  <button
                    type="button"
                    onClick={() => setActiveRecipe(recipe)}
                    className="nc-focus-ring inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl border border-forest-night/16 bg-paper text-xs font-medium text-forest-night hover:border-leaf cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{t('diet:mealActions.viewRecipe')}</span>
                  </button>

                  {plan && (
                    <button
                      type="button"
                      disabled={!evalCheck.allowed}
                      onClick={() => handleAddToPlan(recipe)}
                      className="nc-focus-ring inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl bg-forest-night text-xs font-semibold text-lime hover:bg-leaf hover:text-clinical-white disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t('diet:smartPlanner.recipesTab.addToPlan')}</span>
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        {filtered.length > visibleLimit && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleLimit((v) => v + 48)}
              className="nc-focus-ring inline-flex min-h-[42px] items-center rounded-full border border-forest-night/18 bg-paper px-5 py-2 text-xs font-medium text-forest-night hover:border-leaf cursor-pointer"
            >
              {t('diet:smartPlanner.replace.showMore')} ({filtered.length - visibleLimit})
            </button>
          </div>
        )}
      </section>

      <PlannerRecipeSheet
        recipe={activeRecipe}
        hideCalories={hideCalories}
        onClose={() => setActiveRecipe(null)}
      />
    </div>
  )
}
