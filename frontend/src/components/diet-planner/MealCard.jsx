import { ArrowLeftRight, Clock } from 'lucide-react'
import { MEAL_IMAGES } from '../../data/mealImages'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { formatIllustrativeMealCost } from '../../utils/globalFormatting'

const DIET_BADGE = {
  vegan: { label: 'Vegan', dot: 'bg-leaf' },
  vegetarian: { label: 'Veg', dot: 'bg-leaf' },
  eggetarian: { label: 'Egg', dot: 'bg-turmeric' },
  non_vegetarian: { label: 'Non-Veg', dot: 'bg-chilli' },
}

export function MealCard({
  slotLabel,
  meal,
  onSwapMeal,
  onOpenRecipe,
}) {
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

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-3xl border border-forest-night/12 bg-clinical-white transition-colors hover:border-leaf/40">
      {/* Clickable photo + title area */}
      <div>
        <button
          type="button"
          onClick={() => onOpenRecipe(meal)}
          className="nc-focus-ring group block w-full text-left cursor-pointer"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-sage-mist">
            <img
              src={image.src}
              alt={meal.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute left-3 top-3 rounded-full bg-forest-night/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-lime backdrop-blur-xs">
              {slotLabel}
            </span>
            <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-clinical-white/95 px-2.5 py-1 font-mono text-[10px] font-medium text-forest-night">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${badge.dot}`}
              />
              <span>{badge.label}</span>
            </span>
          </div>

          <div className="p-4 sm:p-5 space-y-2">
            <h3 className="font-display text-lg font-medium leading-snug text-forest-night group-hover:text-leaf transition-colors">
              {meal.name}
            </h3>
            <p className="text-xs leading-relaxed text-forest-night/72">
              {meal.description}
            </p>
          </div>
        </button>

        {/* Nutritional & Practical Meta */}
        <div className="px-4 sm:px-5 pb-4 space-y-3">
          <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-forest-night/8 bg-paper/70 p-2.5 text-center font-mono">
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                Est. kcal
              </span>
              <span className="text-xs font-semibold text-forest-night">
                {meal.calories}
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                Protein
              </span>
              <span className="text-xs font-semibold text-leaf">
                {meal.protein}g
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                Carbs
              </span>
              <span className="text-xs font-semibold text-forest-night">
                {meal.carbs}g
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase text-forest-night/55">
                Fat
              </span>
              <span className="text-xs font-semibold text-forest-night">
                {meal.fat}g
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-forest-night/65">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-leaf" />
              <span>{meal.prepTimeMinutes} min</span>
            </span>
            <span>{formatIllustrativeMealCost(meal, countryContext.countryCode)}</span>
          </div>
        </div>
      </div>

      {/* Actions: View Recipe & Swap Meal */}
      <div className="flex items-center gap-2 border-t border-forest-night/10 px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => onOpenRecipe(meal)}
          className="nc-focus-ring min-h-[44px] flex-1 rounded-full border border-forest-night/15 bg-paper/65 px-3 py-2 text-xs font-semibold text-forest-night hover:border-leaf hover:text-leaf transition-colors cursor-pointer"
        >
          View Recipe
        </button>

        <button
          type="button"
          onClick={() => onSwapMeal(meal)}
          className="nc-focus-ring inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-leaf px-3 py-2 text-xs font-semibold text-clinical-white hover:bg-forest-night transition-colors cursor-pointer"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>Swap Meal</span>
        </button>
      </div>
    </article>
  )
}
