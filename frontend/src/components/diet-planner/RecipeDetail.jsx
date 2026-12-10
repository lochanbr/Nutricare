import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Clock, Globe, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MEAL_IMAGES } from '../../data/mealImages'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import {
  formatCurrencyAmount,
  formatIllustrativeMealCost,
} from '../../utils/globalFormatting'
import { formatRecipeMeasurement } from '../../utils/unitConversions'
import { ORGANIC_EASE } from '../animations/motionTokens'
import { EnglishFallbackNotice } from '../common/EnglishFallbackNotice'

export function RecipeDetail({ meal, customLocalPrice, onClose }) {
  const { t } = useTranslation(['diet', 'common'])
  const prefersReduced = useReducedMotionPreference()
  const { countryContext, measurementPreferences } = useGlobalUser()

  useEffect(() => {
    if (!meal) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [meal, onClose])

  if (!meal) return null

  const image = MEAL_IMAGES[meal.imageKey] || MEAL_IMAGES.balanced_thali

  const costText =
    customLocalPrice !== undefined &&
    customLocalPrice !== null &&
    customLocalPrice !== '' &&
    Number.isFinite(Number(customLocalPrice))
      ? `~${formatCurrencyAmount(Number(customLocalPrice), countryContext.currencyCode)} (your estimate)`
      : formatIllustrativeMealCost(meal, countryContext.countryCode)

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="recipe-detail-title"
        className="fixed inset-0 z-50 flex items-end justify-center bg-night/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      >
        <div aria-hidden="true" onClick={onClose} className="fixed inset-0" />

        <motion.article
          initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: 14 }}
          transition={{ duration: 0.24, ease: ORGANIC_EASE }}
          className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-forest-night/15 bg-paper text-forest-night sm:rounded-3xl"
        >
          {/* Hero Photo */}
          <div className="relative h-56 sm:h-68 w-full overflow-hidden bg-sage-mist">
            <img
              src={image.src}
              alt={meal.name}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={onClose}
              className="nc-focus-ring absolute left-4 top-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-forest-night/88 px-3.5 py-2 text-xs font-medium text-clinical-white backdrop-blur-xs hover:text-lime cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t('common:actions.back')}</span>
            </button>
            <button
              type="button"
              aria-label="Close recipe"
              onClick={onClose}
              className="nc-focus-ring absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-forest-night/88 text-clinical-white backdrop-blur-xs hover:text-lime cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <span className="absolute bottom-2 right-3 rounded-full bg-forest-night/75 px-2.5 py-0.5 font-mono text-[10px] text-clinical-white/85">
              Photo: {image.credit}
            </span>
          </div>

          <div className="p-5 sm:p-8 space-y-6">
            <div className="space-y-2 border-b border-forest-night/12 pb-4">
              <div className="flex flex-wrap gap-1.5">
                {meal.cuisineLabel && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest-night px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-lime">
                    <Globe className="h-3 w-3" />
                    <span>{meal.cuisineLabel}</span>
                  </span>
                )}
                {meal.dietaryTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-mint px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-leaf"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h2
                id="recipe-detail-title"
                className="font-display text-2xl font-semibold text-forest-night sm:text-3xl"
              >
                {meal.name}
              </h2>
              <p className="text-sm leading-relaxed text-forest-night/78">
                {meal.description}
              </p>

              <div className="flex flex-wrap gap-4 pt-1 font-mono text-xs text-forest-night/75">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-leaf" />
                  <span>{meal.prepTimeMinutes} min</span>
                </span>
                <span>{costText}</span>
                <span>Serving: {meal.servingSize}</span>
              </div>
            </div>

            {/* Nutrition Breakdown */}
            <div className="space-y-2">
              <div className="grid grid-cols-5 gap-2 rounded-2xl border border-forest-night/12 bg-clinical-white p-3.5 text-center font-mono">
                <div>
                  <span className="block text-[10px] uppercase text-forest-night/55">Calories</span>
                  <span className="text-sm font-semibold text-forest-night">{meal.calories}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-forest-night/55">Protein</span>
                  <span className="text-sm font-semibold text-leaf">{meal.protein}g</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-forest-night/55">Carbs</span>
                  <span className="text-sm font-semibold text-forest-night">{meal.carbs}g</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-forest-night/55">Fat</span>
                  <span className="text-sm font-semibold text-forest-night">{meal.fat}g</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-forest-night/55">Fibre</span>
                  <span className="text-sm font-semibold text-leaf">{meal.fibre ?? 0}g</span>
                </div>
              </div>
              <p className="font-mono text-[10px] text-forest-night/60">
                Source classification: {meal.dataType}. Actual nutrition depends on home portion sizes and preparation oils.
              </p>
            </div>

            {/* Ingredients & Steps */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
              <div className="sm:col-span-5 rounded-2xl border border-forest-night/12 bg-clinical-white p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-leaf">
                    {t('diet:recipe.ingredients')}
                  </h3>
                  <span className="font-mono text-[10px] text-forest-night/55">
                    {measurementPreferences.system === 'imperial' ? 'Imperial' : 'Metric'}
                  </span>
                </div>
                <ul className="space-y-2 text-xs text-forest-night/85">
                  {meal.ingredients.map((ing) => {
                    const fmt = formatRecipeMeasurement(
                      ing.quantity,
                      ing.unit,
                      measurementPreferences.system,
                    )
                    return (
                      <li key={ing.id} className="flex justify-between gap-2 border-b border-forest-night/6 pb-1.5 last:border-none">
                        <span>{ing.name}</span>
                        <span className="font-mono text-leaf shrink-0">
                          {fmt.quantity} {fmt.unit}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <div className="sm:col-span-7 rounded-2xl border border-forest-night/12 bg-clinical-white p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-leaf">
                    {t('diet:recipe.steps')}
                  </h3>
                  <EnglishFallbackNotice compact />
                </div>
                <ol className="space-y-2.5 text-sm leading-relaxed text-forest-night/85">
                  {meal.steps.map((step, idx) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-leaf font-mono text-[10px] text-clinical-white">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {meal.allergens.length > 0 && (
              <p className="rounded-xl border border-turmeric/40 bg-turmeric/10 px-4 py-2.5 text-xs text-forest-night/85">
                <strong>Declared allergens in recipe:</strong> {meal.allergens.join(', ')}.
              </p>
            )}
          </div>
        </motion.article>
      </div>
    </AnimatePresence>
  )
}
