import { useEffect } from 'react'
import { ArrowUpRight, Clock, Info, ShieldAlert, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { formatHealthNumber } from '../../../i18n/localeFormatting'
import { CANONICAL_NUTRIENT_KEYS } from '../../../services/nutrition/nutritionConstants'
import { scaleRecipeNutrition } from '../../../services/planner/ingredientNutrition'
import { formatCanonicalNutrient } from '../food-explorer/foodCategoryVisuals'
import { MealPhoto } from './MealPhoto'

export function PlannerRecipeSheet({
  recipe,
  portionMultiplier = 1,
  hideCalories = false,
  onClose,
}) {
  const { t, i18n } = useTranslation(['diet', 'common'])
  const navigate = useNavigate()

  useEffect(() => {
    if (!recipe) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [recipe, onClose])

  if (!recipe) return null

  const scaled = scaleRecipeNutrition(recipe.nutrition, portionMultiplier)
  const translated = recipe.translations?.[i18n.language]
  const displayName = translated?.name || recipe.name
  const displayDesc = translated?.description || recipe.description
  const isNonEnFallback = i18n.language !== 'en' && !translated?.name

  const handleOpenInFoodExplorer = (ingredientName) => {
    onClose()
    navigate(`/diet-planner/explorer?q=${encodeURIComponent(ingredientName)}`)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-night/75 p-0 backdrop-blur-xs sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nc-planner-recipe-heading"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-clinical-white/15 bg-paper text-forest-night shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-clinical-white/12 bg-forest-night px-5 py-4 text-clinical-white">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-lime">
              {recipe.cuisineLabel} · {recipe.cookingMethod?.replace('_', ' ')} ·{' '}
              {recipe.totalTimeMinutes} min
            </p>
            <h2
              id="nc-planner-recipe-heading"
              className="mt-1 font-display text-xl font-semibold sm:text-2xl"
            >
              {displayName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('diet:foodExplorer.actions.close')}
            className="nc-focus-ring-dark inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-clinical-white/20 text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
            <div className="sm:col-span-5 overflow-hidden rounded-2xl border border-forest-night/12">
              <MealPhoto recipe={recipe} alt={displayName} />
            </div>

            <div className="sm:col-span-7 space-y-3">
              {isNonEnFallback && (
                <p className="inline-block rounded-full bg-sage-mist px-2.5 py-0.5 font-mono text-[10px] text-leaf">
                  {t('diet:smartPlanner.card.shownInEnglish')}
                </p>
              )}
              <p className="text-sm leading-relaxed text-forest-night/80">{displayDesc}</p>

              <div className="flex flex-wrap gap-2 font-mono text-[11px] text-forest-night/75">
                <span className="inline-flex items-center gap-1 rounded-lg bg-clinical-white px-2.5 py-1 border border-forest-night/12">
                  <Clock className="h-3.5 w-3.5 text-leaf" />
                  Prep {recipe.prepTimeMinutes}m · Cook {recipe.cookTimeMinutes}m
                </span>
                <span className="rounded-lg bg-clinical-white px-2.5 py-1 border border-forest-night/12">
                  {portionMultiplier}× · ~
                  {scaled?.servingGramsApprox
                    ? `${formatHealthNumber(scaled.servingGramsApprox, { lang: i18n.language })} g`
                    : recipe.portionDescription}
                </span>
              </div>

              {recipe.reviewStatus === 'drafted-needs-review' && (
                <p className="rounded-xl border border-forest-night/12 bg-sage-mist/60 px-3 py-2 text-[11px] text-forest-night/78">
                  {t('diet:smartPlanner.recipeDetail.draftedNotice')}
                </p>
              )}
            </div>
          </div>

          {/* Derived Allergens & Diet Badges */}
          <div className="rounded-2xl border border-forest-night/12 bg-clinical-white p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-forest-night/65 mr-1">
                {t('diet:smartPlanner.recipeDetail.derivedAllergens')}:
              </span>
              {(recipe.safety?.derivedAllergens || []).length === 0 ? (
                <span className="rounded-full bg-mint px-2.5 py-0.5 font-mono text-[10px] text-leaf">
                  {t('diet:smartPlanner.recipeDetail.noneTopAllergens')}
                </span>
              ) : (
                recipe.safety.derivedAllergens.map((alg) => (
                  <span
                    key={alg}
                    className="rounded-full border border-chilli/30 bg-chilli/10 px-2.5 py-0.5 font-mono text-[10px] text-chilli"
                  >
                    {alg.replace('_', ' ')}
                  </span>
                ))
              )}
              {recipe.safety?.hasUnknownAllergen && (
                <span className="rounded-full bg-turmeric/20 px-2.5 py-0.5 font-mono text-[10px] text-forest-night">
                  {t('diet:smartPlanner.recipeDetail.unknownAllergenNote')}
                </span>
              )}
            </div>
            <p className="inline-flex items-start gap-1.5 text-[11px] text-forest-night/68">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-leaf mt-0.5" />
              <span>{t('diet:smartPlanner.disclosures.allergenNotice')}</span>
            </p>
          </div>

          {/* Scaled Nutrients Panel (respects hideCalories) */}
          {!hideCalories && scaled && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-forest-night">
                  {t('diet:smartPlanner.recipeDetail.nutritionPanelTitle')}
                </h3>
                {scaled.isPartialData && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-turmeric">
                    <Info className="h-3.5 w-3.5" />
                    <span>{t('diet:smartPlanner.card.partialDataLabel')}</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CANONICAL_NUTRIENT_KEYS.map((key) => {
                  const fmt = formatCanonicalNutrient(scaled.raw[key], key, t, i18n.language)
                  return (
                    <div
                      key={key}
                      className={`rounded-xl border p-2.5 text-xs ${
                        fmt.status === 'unavailable'
                          ? 'border-dashed border-forest-night/18 bg-paper/70'
                          : 'border-forest-night/12 bg-clinical-white'
                      }`}
                    >
                      <span className="block text-[11px] text-forest-night/65">
                        {t(`diet:foodExplorer.nutrients.${key}`)}
                      </span>
                      <span className="mt-1 block font-mono font-semibold text-forest-night">
                        {fmt.display}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Structured Ingredients + Deep link to USDA Food Explorer */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-forest-night/12 bg-clinical-white p-4 space-y-2.5">
              <h3 className="font-display text-base font-semibold text-forest-night">
                {t('diet:recipe.ingredients')}
              </h3>
              <ul className="space-y-2 text-xs">
                {(recipe.ingredients || []).map((ing, idx) => {
                  const scaledQty = Math.round(Number(ing.quantity || 0) * portionMultiplier * 10) / 10
                  return (
                    <li
                      key={`${ing.ingredientId || ing.id || idx}`}
                      className="flex items-center justify-between gap-2 border-b border-forest-night/8 pb-1.5 last:border-b-0 last:pb-0"
                    >
                      <span className="text-forest-night">
                        {ing.name}{' '}
                        <span className="font-mono text-forest-night/65">
                          ({scaledQty} {ing.unit})
                        </span>
                      </span>
                      {ing.fdcId && (
                        <button
                          type="button"
                          onClick={() => handleOpenInFoodExplorer(ing.name.split('(')[0].trim())}
                          className="nc-focus-ring inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] text-leaf hover:underline cursor-pointer"
                        >
                          <span>{t('diet:smartPlanner.recipeDetail.seeNutrients')}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="rounded-2xl border border-forest-night/12 bg-clinical-white p-4 space-y-2.5">
              <h3 className="font-display text-base font-semibold text-forest-night">
                {t('diet:recipe.steps')}
              </h3>
              <ol className="space-y-2 text-xs leading-relaxed text-forest-night/85 list-decimal pl-4">
                {(recipe.steps || []).map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
