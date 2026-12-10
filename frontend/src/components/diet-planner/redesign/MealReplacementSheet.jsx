import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Check, Clock, Search, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useGlobalUser } from '../../../hooks/useGlobalUser'
import { useSmartPlanner } from '../../../hooks/useSmartPlanner'
import { translateDayName } from '../../../i18n/contentTranslator'
import {
  evaluateManualRecipeCandidate,
  getRankedReplacements,
} from '../../../services/planner/replacementEngine'
import { MealPhoto } from './MealPhoto'

export function MealReplacementSheet({
  context, // { dayName, slotId }
  onClose,
}) {
  const { t, i18n } = useTranslation(['diet', 'common'])
  const { globalUserProfile, regionalFoodPreferences } = useGlobalUser()
  const {
    plan,
    recipes,
    targets,
    plannerSettings,
    replaceSlotRecipe,
  } = useSmartPlanner()

  const [searchQuery, setSearchQuery] = useState('')
  const [showAllRanked, setShowAllRanked] = useState(false)
  const [mode, setMode] = useState('suggested') // 'suggested' | 'manual_explorer'
  const [lockOnSwap, setLockOnSwap] = useState(false)

  useEffect(() => {
    if (!context) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [context, onClose])

  const ranked = useMemo(() => {
    if (!context || !plan) return []
    return getRankedReplacements({
      plan,
      dayName: context.dayName,
      slotId: context.slotId,
      recipes,
      targets,
      profile: globalUserProfile,
      preferences: regionalFoodPreferences,
      settings: plannerSettings,
      searchText: searchQuery,
    })
  }, [
    context,
    plan,
    recipes,
    targets,
    globalUserProfile,
    regionalFoodPreferences,
    plannerSettings,
    searchQuery,
  ])

  const manualCatalog = useMemo(() => {
    if (mode !== 'manual_explorer' || !context || !plan) return []
    const q = searchQuery.trim().toLowerCase()
    return recipes
      .filter((r) => {
        if (!q) return true
        return `${r.name} ${r.cuisineLabel} ${r.mainIngredientGroup}`.toLowerCase().includes(q)
      })
      .slice(0, 24)
      .map((recipe) => ({
        recipe,
        evaluation: evaluateManualRecipeCandidate({
          recipe,
          slotId: context.slotId,
          plan,
          dayName: context.dayName,
          profile: globalUserProfile,
          preferences: regionalFoodPreferences,
          settings: plannerSettings,
        }),
      }))
  }, [
    mode,
    context,
    plan,
    recipes,
    searchQuery,
    globalUserProfile,
    regionalFoodPreferences,
    plannerSettings,
  ])

  if (!context || !plan) return null

  const currentSlot = plan.days?.[context.dayName]?.[context.slotId]
  const visibleRanked = showAllRanked ? ranked : ranked.slice(0, 6)
  const hideCalories = Boolean(plannerSettings.hideCalories)

  const handleConfirm = (recipe, mult = 1) => {
    replaceSlotRecipe({
      dayName: context.dayName,
      slotId: context.slotId,
      newRecipe: recipe,
      portionMultiplier: mult,
      keepLockState: !lockOnSwap,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-night/75 p-0 backdrop-blur-xs sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nc-replace-sheet-heading"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-clinical-white/15 bg-paper text-forest-night shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-clinical-white/12 bg-forest-night px-5 py-4 text-clinical-white">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-lime">
              {translateDayName(context.dayName, t)} · {t(`diet:dailyPlate.slots.${context.slotId}`)}
            </p>
            <h2
              id="nc-replace-sheet-heading"
              className="mt-0.5 font-display text-xl font-semibold"
            >
              {t('diet:smartPlanner.replace.heading')}
            </h2>
            {currentSlot?.recipe && (
              <p className="mt-1 text-xs text-clinical-white/75">
                {t('diet:smartPlanner.replace.replacingPrefix')}: {currentSlot.recipe.name}
              </p>
            )}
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

        {/* Mode & Search Bar */}
        <div className="border-b border-forest-night/10 bg-clinical-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-forest-night/14 bg-paper p-1">
              <button
                type="button"
                onClick={() => setMode('suggested')}
                className={`nc-focus-ring rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  mode === 'suggested'
                    ? 'bg-forest-night text-lime'
                    : 'text-forest-night/75 hover:text-forest-night'
                }`}
              >
                {t('diet:smartPlanner.replace.suggestedTab')} ({ranked.length})
              </button>
              <button
                type="button"
                onClick={() => setMode('manual_explorer')}
                className={`nc-focus-ring rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  mode === 'manual_explorer'
                    ? 'bg-forest-night text-lime'
                    : 'text-forest-night/75 hover:text-forest-night'
                }`}
              >
                {t('diet:smartPlanner.replace.allRecipesTab')}
              </button>
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs text-forest-night/80 cursor-pointer">
              <input
                type="checkbox"
                checked={lockOnSwap}
                onChange={(e) => setLockOnSwap(e.target.checked)}
                className="h-4 w-4 accent-leaf"
              />
              <span>{t('diet:smartPlanner.replace.lockAfterSwap')}</span>
            </label>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-forest-night/50" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('diet:smartPlanner.replace.searchPlaceholder')}
              className="nc-focus-ring min-h-[42px] w-full rounded-xl border border-forest-night/16 bg-paper pr-3 pl-9 text-xs text-forest-night"
            />
          </div>
        </div>

        {/* Candidates List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {mode === 'suggested' ? (
            visibleRanked.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-forest-night/20 bg-clinical-white p-6 text-center text-xs text-forest-night/70">
                {t('diet:smartPlanner.replace.noCandidates')}
              </p>
            ) : (
              <>
                {visibleRanked.map((cand) => {
                  const { recipe, suggestedMultiplier, scaled, deltas, resultingDay, reasonKeys } = cand
                  const translatedName = recipe.translations?.[i18n.language]?.name || recipe.name
                  return (
                    <div
                      key={recipe.id}
                      className="flex flex-col gap-3 rounded-2xl border border-forest-night/12 bg-clinical-white p-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="w-full sm:w-28 shrink-0 overflow-hidden rounded-xl">
                        <MealPhoto recipe={recipe} compact alt={translatedName} />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-leaf">
                            {recipe.cuisineLabel}
                          </span>
                          <span className="font-mono text-[10px] text-forest-night/60 inline-flex items-center gap-0.5">
                            <Clock className="h-3 w-3" /> {recipe.totalTimeMinutes}m
                          </span>
                          {reasonKeys.slice(0, 2).map((rk) => (
                            <span
                              key={rk}
                              className="rounded-full bg-mint px-2 py-0.5 font-mono text-[10px] text-leaf"
                            >
                              {t(`diet:smartPlanner.replace.reasons.${rk}`, { defaultValue: rk })}
                            </span>
                          ))}
                        </div>

                        <h3 className="font-display text-base font-semibold text-forest-night">
                          {translatedName}
                        </h3>

                        {!hideCalories && (
                          <p className="font-mono text-[11px] text-forest-night/75">
                            {suggestedMultiplier}× · {scaled.display.energyKcal} kcal (
                            {deltas.calories >= 0 ? `+${deltas.calories}` : deltas.calories}) ·{' '}
                            P {scaled.display.proteinG}g (
                            {deltas.proteinG >= 0 ? `+${deltas.proteinG}` : deltas.proteinG}g) →{' '}
                            Day: {resultingDay.energyKcal} kcal
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleConfirm(recipe, suggestedMultiplier)}
                        className="nc-focus-ring inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1 rounded-xl bg-forest-night px-4 py-2 text-xs font-semibold text-lime hover:bg-leaf hover:text-clinical-white cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{t('diet:smartPlanner.replace.useMeal')}</span>
                      </button>
                    </div>
                  )
                })}

                {ranked.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setShowAllRanked((v) => !v)}
                    className="nc-focus-ring w-full min-h-[42px] rounded-xl border border-forest-night/16 bg-clinical-white text-xs font-medium text-forest-night hover:border-leaf cursor-pointer"
                  >
                    {showAllRanked
                      ? t('diet:smartPlanner.replace.showLess')
                      : `${t('diet:smartPlanner.replace.showMore')} (${ranked.length - 6})`}
                  </button>
                )}
              </>
            )
          ) : (
            manualCatalog.map(({ recipe, evaluation }) => (
              <div
                key={recipe.id}
                className={`flex flex-col gap-2 rounded-2xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                  evaluation.allowed
                    ? 'border-forest-night/12 bg-clinical-white'
                    : 'border-chilli/30 bg-chilli/5'
                }`}
              >
                <div className="space-y-1">
                  <h3 className="font-display text-sm font-semibold text-forest-night">
                    {recipe.name}
                  </h3>
                  <p className="font-mono text-[11px] text-forest-night/65">
                    {recipe.cuisineLabel} · {recipe.slots.join(', ')}
                    {!hideCalories &&
                      ` · ${recipe.nutrition?.perServingDisplay?.energyKcal ?? '—'} kcal`}
                  </p>
                  {!evaluation.allowed && (
                    <p className="inline-flex items-center gap-1 text-[11px] text-chilli font-medium">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {t('diet:smartPlanner.replace.blockedPrefix')}:{' '}
                        {evaluation.hardReasons.join(', ')}
                      </span>
                    </p>
                  )}
                  {evaluation.allowed && evaluation.softWarnings.length > 0 && (
                    <p className="text-[11px] text-turmeric font-medium">
                      {t('diet:smartPlanner.replace.softWarningPrefix')}:{' '}
                      {evaluation.softWarnings.join(', ')}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!evaluation.allowed}
                  onClick={() => handleConfirm(recipe, 1)}
                  className="nc-focus-ring inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl bg-forest-night px-3.5 text-xs font-semibold text-lime disabled:opacity-40 cursor-pointer"
                >
                  {t('diet:smartPlanner.replace.useMeal')}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
