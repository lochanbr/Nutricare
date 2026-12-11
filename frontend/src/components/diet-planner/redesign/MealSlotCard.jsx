import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Clock,
  Info,
  Lock,
  Minus,
  Plus,
  Unlock,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PLANNER_SAFETY_CONFIG } from '../../../data/planner/nutritionTargetConfig'
import { getLocalizedRecipeContent } from '../../../data/planner/recipeTranslations'
import { formatHealthNumber } from '../../../i18n/localeFormatting'
import { scaleRecipeNutrition } from '../../../services/planner/ingredientNutrition'
import { MealPhoto } from './MealPhoto'

export function MealSlotCard({
  dayName,
  slotId,
  slotEntry,
  hideCalories = false,
  hasConflict = false,
  onViewRecipe,
  onReplaceMeal,
  onToggleLock,
  onToggleCompleted,
  onChangePortion,
  onEnableRepeats,
  onOpenSettings,
}) {
  const { t, i18n } = useTranslation(['diet', 'common'])

  // Explicit Honest Gap State when no eligible non-repeating recipe fits rules
  if (!slotEntry || slotEntry.status === 'gap' || !slotEntry.recipe) {
    const gap = slotEntry?.gapInfo
    return (
      <article className="flex flex-col justify-between rounded-3xl border border-dashed border-turmeric/50 bg-clinical-white p-5 text-forest-night space-y-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-turmeric/15 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-forest-night">
            <AlertTriangle className="h-3.5 w-3.5 text-turmeric" />
            <span>{t(`diet:dailyPlate.slots.${slotId}`)} · {t('diet:smartPlanner.gaps.badge')}</span>
          </span>
          <h3 className="font-display text-lg font-semibold text-forest-night">
            {t('diet:smartPlanner.gaps.heading')}
          </h3>
          <p className="text-xs leading-relaxed text-forest-night/75">
            {gap?.reason || t('diet:smartPlanner.gaps.defaultReason')}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-forest-night/10">
          <button
            type="button"
            onClick={onOpenSettings}
            className="nc-focus-ring inline-flex min-h-[42px] items-center rounded-xl border border-forest-night/18 bg-paper px-3.5 py-1.5 text-xs font-medium text-forest-night hover:border-leaf cursor-pointer"
          >
            {t('diet:smartPlanner.gaps.relaxSettings')}
          </button>
          <button
            type="button"
            onClick={onEnableRepeats}
            className="nc-focus-ring inline-flex min-h-[42px] items-center rounded-xl bg-forest-night px-3.5 py-1.5 text-xs font-semibold text-lime hover:bg-leaf hover:text-clinical-white cursor-pointer"
          >
            {t('diet:smartPlanner.gaps.allowRepeats')}
          </button>
        </div>
      </article>
    )
  }

  const { recipe, portionMultiplier = 1, locked, completed, isRepeatedOptIn } = slotEntry
  const scaled = scaleRecipeNutrition(recipe.nutrition, portionMultiplier)
  const display = scaled?.display || {}
  const isPortionOutOfRange =
    portionMultiplier < PLANNER_SAFETY_CONFIG.autoPortionMin ||
    portionMultiplier > PLANNER_SAFETY_CONFIG.autoPortionMax

  const localized = getLocalizedRecipeContent(recipe, i18n.language)
  const displayName = localized.name
  const needsEnglishNotice = localized.isShowingEnglishFallback

  return (
    <article
      className={`flex flex-col justify-between overflow-hidden rounded-3xl border transition-colors ${
        hasConflict
          ? 'border-chilli bg-clinical-white'
          : completed
            ? 'border-leaf/35 bg-mint/45'
            : 'border-forest-night/12 bg-clinical-white hover:border-leaf/40'
      }`}
    >
      <div>
        {/* Photo + Badges */}
        <div className="relative">
          <MealPhoto
            recipe={recipe}
            alt={displayName}
            illustrativeLabel={t('diet:smartPlanner.card.illustrative')}
          />

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-forest-night/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-lime backdrop-blur-xs">
              {t(`diet:dailyPlate.slots.${slotId}`)}
            </span>
            {completed && (
              <span className="inline-flex items-center gap-1 rounded-full bg-leaf px-2.5 py-1 font-mono text-[10px] font-semibold text-clinical-white">
                <Check className="h-3 w-3" />
                <span>{t('diet:smartPlanner.card.completed')}</span>
              </span>
            )}
            {locked && (
              <span className="inline-flex items-center gap-1 rounded-full bg-clinical-white/95 px-2.5 py-1 font-mono text-[10px] font-semibold text-forest-night">
                <Lock className="h-3 w-3 text-leaf" />
                <span>{t('diet:smartPlanner.card.locked')}</span>
              </span>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-3">
          {hasConflict && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-chilli/35 bg-chilli/10 px-3 py-2 text-xs text-chilli">
              <span className="font-semibold">
                {t('diet:smartPlanner.card.conflictWarning')}
              </span>
              <button
                type="button"
                onClick={() => onReplaceMeal(dayName, slotId)}
                className="font-mono underline cursor-pointer shrink-0"
              >
                {t('diet:mealActions.replaceMeal')}
              </button>
            </div>
          )}

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-forest-night/65">
              <span>{recipe.cuisineLabel}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {recipe.totalTimeMinutes} min
              </span>
              {recipe.reviewStatus === 'drafted-needs-review' && (
                <>
                  <span>·</span>
                  <span className="rounded-md bg-sage-mist px-1.5 py-0.5 text-[10px] text-forest-night/80">
                    {t('diet:smartPlanner.card.draftedBadge')}
                  </span>
                </>
              )}
              {isRepeatedOptIn && (
                <span className="rounded-md bg-turmeric/20 px-1.5 py-0.5 text-[10px] text-forest-night">
                  {t('diet:smartPlanner.card.repeatedOptIn')}
                </span>
              )}
            </div>

            <h3 className="font-display text-lg leading-snug font-semibold text-forest-night">
              {displayName}
            </h3>

            {needsEnglishNotice && (
              <p className="font-mono text-[10px] text-leaf">
                {t('diet:smartPlanner.card.shownInEnglish')}
              </p>
            )}
          </div>

          {/* Portion & Gram Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-forest-night/10 bg-paper/75 px-3 py-2 text-xs">
            <span className="font-mono text-[11px] text-forest-night/80">
              {portionMultiplier}× · ~
              {scaled?.servingGramsApprox
                ? `${formatHealthNumber(scaled.servingGramsApprox, { lang: i18n.language })} g`
                : recipe.portionDescription}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={`${t('diet:smartPlanner.card.decreasePortion')} ${displayName}`}
                disabled={portionMultiplier <= PLANNER_SAFETY_CONFIG.manualPortionMin}
                onClick={() =>
                  onChangePortion(dayName, slotId, Math.max(0.5, portionMultiplier - 0.25))
                }
                className="nc-focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg border border-forest-night/15 bg-clinical-white text-forest-night hover:border-leaf disabled:opacity-35 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={`${t('diet:smartPlanner.card.increasePortion')} ${displayName}`}
                disabled={portionMultiplier >= PLANNER_SAFETY_CONFIG.manualPortionMax}
                onClick={() =>
                  onChangePortion(dayName, slotId, Math.min(3.0, portionMultiplier + 0.25))
                }
                className="nc-focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg border border-forest-night/15 bg-clinical-white text-forest-night hover:border-leaf disabled:opacity-35 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {isPortionOutOfRange && (
            <p className="text-[11px] text-turmeric font-medium">
              {t('diet:smartPlanner.card.portionNotice')}
            </p>
          )}

          {/* Nutrition OR Calm Balance Cues (hideCalories safeguard) */}
          {hideCalories ? (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(display.proteinG || 0) >= 15 && (
                <span className="rounded-full bg-mint px-2.5 py-0.5 font-mono text-[11px] text-leaf">
                  {t('diet:smartPlanner.card.cueProtein')}
                </span>
              )}
              {(display.fibreG || 0) >= 5 && (
                <span className="rounded-full bg-sage-mist px-2.5 py-0.5 font-mono text-[11px] text-forest-night">
                  {t('diet:smartPlanner.card.cueFibre')}
                </span>
              )}
              <span className="rounded-full bg-paper px-2.5 py-0.5 font-mono text-[11px] text-forest-night/75">
                {recipe.cuisineLabel}
              </span>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-forest-night/10 bg-paper/55 p-2.5 text-center font-mono text-[11px]">
                <div>
                  <span className="block text-[10px] text-forest-night/55">kcal</span>
                  <span className="font-semibold text-forest-night">
                    {display.energyKcal != null
                      ? formatHealthNumber(display.energyKcal, { lang: i18n.language })
                      : '—'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-forest-night/55">
                    {t('diet:dailyPlate.protein')}
                  </span>
                  <span className="font-semibold text-forest-night">
                    {display.proteinG != null ? `${display.proteinG}g` : '—'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-forest-night/55">
                    {t('diet:dailyPlate.carbs')}
                  </span>
                  <span className="font-semibold text-forest-night">
                    {display.carbsG != null ? `${display.carbsG}g` : '—'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-forest-night/55">
                    {t('diet:dailyPlate.fat')}
                  </span>
                  <span className="font-semibold text-forest-night">
                    {display.fatG != null ? `${display.fatG}g` : '—'}
                  </span>
                </div>
              </div>

              {scaled?.isPartialData && (
                <p
                  className="inline-flex items-center gap-1 font-mono text-[10px] text-forest-night/62"
                  title={t('diet:smartPlanner.card.partialDataTooltip')}
                >
                  <Info className="h-3 w-3 text-turmeric" />
                  <span>{t('diet:smartPlanner.card.partialDataLabel')}</span>
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Accessible Action Footer */}
      <div className="grid grid-cols-2 gap-1.5 border-t border-forest-night/10 bg-paper/45 p-3">
        <button
          type="button"
          onClick={() => onViewRecipe(recipe, portionMultiplier)}
          className="nc-focus-ring inline-flex min-h-[42px] items-center justify-center rounded-xl border border-forest-night/16 bg-clinical-white px-2.5 text-xs font-medium text-forest-night hover:border-leaf cursor-pointer"
        >
          {t('diet:mealActions.viewRecipe')}
        </button>

        <button
          type="button"
          onClick={() => onReplaceMeal(dayName, slotId)}
          className="nc-focus-ring inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl border border-forest-night/16 bg-clinical-white px-2.5 text-xs font-medium text-forest-night hover:border-leaf cursor-pointer"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>{t('diet:mealActions.replaceMeal')}</span>
        </button>

        <button
          type="button"
          aria-pressed={Boolean(locked)}
          onClick={() => onToggleLock(dayName, slotId)}
          className={`nc-focus-ring inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl border px-2.5 text-xs font-medium cursor-pointer ${
            locked
              ? 'border-leaf bg-mint text-leaf font-semibold'
              : 'border-forest-night/16 bg-clinical-white text-forest-night hover:border-leaf'
          }`}
        >
          {locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
          <span>
            {locked
              ? t('diet:smartPlanner.card.locked')
              : t('diet:smartPlanner.card.lockAction')}
          </span>
        </button>

        <button
          type="button"
          aria-pressed={Boolean(completed)}
          onClick={() => onToggleCompleted(dayName, slotId)}
          className={`nc-focus-ring inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-semibold cursor-pointer transition-colors ${
            completed
              ? 'bg-leaf text-clinical-white'
              : 'bg-forest-night text-lime hover:bg-leaf hover:text-clinical-white'
          }`}
        >
          <Check className="h-3.5 w-3.5" />
          <span>
            {completed
              ? t('diet:smartPlanner.card.completed')
              : t('diet:mealActions.markCompleted')}
          </span>
        </button>
      </div>
    </article>
  )
}
