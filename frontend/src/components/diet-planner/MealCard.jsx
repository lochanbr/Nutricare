import {
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  ShoppingBasket,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MEAL_IMAGES } from '../../data/mealImages'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import {
  formatCurrencyAmount,
  formatIllustrativeMealCost,
} from '../../utils/globalFormatting'

const DIET_BADGE = {
  vegan: { label: 'Vegan', dot: 'bg-leaf' },
  vegetarian: { label: 'Veg', dot: 'bg-leaf' },
  pescatarian: { label: 'Pescatarian', dot: 'bg-sky-600' },
  eggetarian: { label: 'Eggetarian', dot: 'bg-turmeric' },
  non_vegetarian: { label: 'Non-Veg', dot: 'bg-chilli' },
}

export function MealCard({
  slotLabel,
  meal,
  featured = false,
  isCompleted = false,
  addedToGrocery = false,
  customLocalPrice,
  onSwapMeal,
  onOpenRecipe,
  onToggleCompleted,
  onAddToGrocery,
}) {
  const { t } = useTranslation(['diet', 'common'])
  const { countryContext } = useGlobalUser()

  if (!meal) {
    return (
      <article className="flex flex-col justify-center rounded-3xl border border-forest-night/12 bg-clinical-white p-5 text-center text-xs text-forest-night/65">
        No matching {slotLabel.toLowerCase()} option fits all active restrictions. Try relaxing a restriction or custom allergy filter.
      </article>
    )
  }

  const image = MEAL_IMAGES[meal.imageKey] || MEAL_IMAGES.balanced_thali
  const badge = DIET_BADGE[meal.dietType] || DIET_BADGE.vegetarian

  const priceDisplay =
    customLocalPrice !== undefined &&
    customLocalPrice !== null &&
    customLocalPrice !== '' &&
    Number.isFinite(Number(customLocalPrice))
      ? `~${formatCurrencyAmount(Number(customLocalPrice), countryContext.currencyCode)} (your est.)`
      : formatIllustrativeMealCost(meal, countryContext.countryCode)

  return (
    <article
      className={`flex flex-col justify-between overflow-hidden rounded-3xl border transition-colors ${
        isCompleted
          ? 'border-leaf bg-mint/28'
          : 'border-forest-night/12 bg-clinical-white hover:border-leaf/40'
      } ${featured ? 'lg:flex-row' : ''}`}
    >
      {/* Photo & Summary */}
      <div className={featured ? 'lg:w-[44%] shrink-0' : ''}>
        <button
          type="button"
          onClick={() => onOpenRecipe(meal)}
          className="nc-focus-ring group block h-full w-full text-left cursor-pointer"
        >
          <div
            className={`relative w-full overflow-hidden bg-sage-mist ${
              featured ? 'aspect-[16/10] lg:h-full lg:aspect-auto' : 'aspect-[16/10]'
            }`}
          >
            <img
              src={image.src}
              alt={meal.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute left-3 top-3 rounded-full bg-forest-night/88 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-lime backdrop-blur-xs">
              {slotLabel}
            </span>
            <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-clinical-white/95 px-2.5 py-1 font-mono text-[10px] font-medium text-forest-night">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${badge.dot}`}
              />
              <span>{badge.label}</span>
            </span>
            {isCompleted && (
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-leaf px-2.5 py-1 font-mono text-[10px] font-semibold text-clinical-white">
                <CheckCircle2 className="h-3 w-3" />
                <span>Completed</span>
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Right / Bottom Body + Macros + 4 Actions */}
      <div className="flex flex-1 flex-col justify-between">
        <div className="p-4 sm:p-5 space-y-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-leaf">
              <span>{meal.cuisineLabel || meal.globalCuisine || meal.cuisine}</span>
              <span>·</span>
              <span>
                {meal.budgetTier === 'low' || meal.budgetTier === 'budget'
                  ? 'Low budget'
                  : meal.budgetTier === 'flexible'
                    ? 'Flexible budget'
                    : 'Moderate budget'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenRecipe(meal)}
              className="nc-focus-ring mt-1 block text-left cursor-pointer"
            >
              <h3 className="font-display text-lg font-medium leading-snug text-forest-night hover:text-leaf transition-colors sm:text-xl">
                {meal.name}
              </h3>
            </button>
            <p className="mt-1 text-xs leading-relaxed text-forest-night/74">
              {meal.description}
            </p>
          </div>

          {/* Nutritional Grid including Fibre */}
          <div className="grid grid-cols-5 gap-1.5 rounded-2xl border border-forest-night/8 bg-paper/75 p-2.5 text-center font-mono">
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                {t('diet:dailyPlate.estKcal')}
              </span>
              <span className="text-xs font-semibold text-forest-night">
                {meal.calories}
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                {t('diet:dailyPlate.protein')}
              </span>
              <span className="text-xs font-semibold text-leaf">
                {meal.protein}g
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                {t('diet:dailyPlate.carbs')}
              </span>
              <span className="text-xs font-semibold text-forest-night">
                {meal.carbs}g
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                {t('diet:dailyPlate.fat')}
              </span>
              <span className="text-xs font-semibold text-forest-night">
                {meal.fat}g
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                {t('diet:dailyPlate.fibre')}
              </span>
              <span className="text-xs font-semibold text-leaf">
                {meal.fibre ?? 0}g
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-forest-night/68">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-leaf" />
              <span>{meal.prepTimeMinutes} {t('common:units.min')}</span>
            </span>
            <span>{priceDisplay}</span>
          </div>
        </div>

        {/* 4 Actions: View Recipe, Replace Meal, Add to Grocery List, Mark as Completed */}
        <div className="grid grid-cols-2 gap-2 border-t border-forest-night/10 px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={() => onOpenRecipe(meal)}
            className="nc-focus-ring min-h-[44px] rounded-full border border-forest-night/15 bg-paper/70 px-3 py-2 text-xs font-semibold text-forest-night hover:border-leaf hover:text-leaf transition-colors cursor-pointer"
          >
            {t('diet:mealActions.viewRecipe')}
          </button>

          <button
            type="button"
            onClick={() => onSwapMeal(meal)}
            className="nc-focus-ring inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-leaf px-3 py-2 text-xs font-semibold text-clinical-white hover:bg-forest-night transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>{t('diet:mealActions.replaceMeal')}</span>
          </button>

          <button
            type="button"
            onClick={() => onAddToGrocery?.(meal)}
            className={`nc-focus-ring inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-medium transition-colors cursor-pointer ${
              addedToGrocery
                ? 'border-leaf bg-mint text-leaf font-semibold'
                : 'border-forest-night/14 bg-clinical-white text-forest-night/80 hover:border-leaf hover:text-leaf'
            }`}
          >
            <ShoppingBasket className="h-3.5 w-3.5 shrink-0" />
            <span>{addedToGrocery ? t('diet:mealActions.inGroceryList') : t('diet:mealActions.addToGrocery')}</span>
          </button>

          <button
            type="button"
            aria-pressed={isCompleted}
            onClick={() => onToggleCompleted?.()}
            className={`nc-focus-ring inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-medium transition-colors cursor-pointer ${
              isCompleted
                ? 'border-leaf bg-forest-night text-lime font-semibold'
                : 'border-forest-night/14 bg-clinical-white text-forest-night/80 hover:border-leaf hover:text-leaf'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{isCompleted ? t('diet:mealActions.completed') : t('diet:mealActions.markCompleted')}</span>
          </button>
        </div>
      </div>
    </article>
  )
}
