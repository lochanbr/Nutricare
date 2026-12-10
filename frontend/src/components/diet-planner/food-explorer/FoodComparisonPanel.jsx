import { useMemo, useState } from 'react'
import { RefreshCw, Scale, Trash2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  CANONICAL_NUTRIENT_KEYS,
  STANDARD_GRAM_PRESETS,
} from '../../../services/nutrition/nutritionConstants'
import { calculateScaledNutrients } from '../../../services/nutrition/portionCalculator'
import { formatCanonicalNutrient } from './foodCategoryVisuals'

export function FoodComparisonPanel({
  comparedFoods,
  onRemoveFood,
  onRequestReplace,
  onClearAll,
}) {
  const { t, i18n } = useTranslation(['diet'])
  const [compareGramsInput, setCompareGramsInput] = useState('100')

  const validGrams = useMemo(() => {
    const num = Number(compareGramsInput)
    return Number.isFinite(num) && num > 0 ? num : null
  }, [compareGramsInput])

  const scaledEntries = useMemo(() => {
    if (!validGrams || !comparedFoods.length) return []
    return comparedFoods.map((food) => ({
      food,
      scaled: calculateScaledNutrients(food, validGrams),
    }))
  }, [comparedFoods, validGrams])

  return (
    <section
      aria-labelledby="nc-usda-compare-heading"
      className="rounded-3xl border border-clinical-white/14 bg-dark-surface p-5 text-clinical-white sm:p-6 space-y-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            <Scale className="h-3.5 w-3.5" />
            <span>
              {t('diet:foodExplorer.compare.heading')} ({comparedFoods.length}/3)
            </span>
          </span>
          <h3
            id="nc-usda-compare-heading"
            className="mt-1 font-display text-xl font-medium text-clinical-white sm:text-2xl"
          >
            {t('diet:foodExplorer.compare.subtitle')}
          </h3>
        </div>

        {comparedFoods.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-clinical-white/70">
              {t('diet:foodExplorer.compare.servingSize')}:
            </span>
            {STANDARD_GRAM_PRESETS.map((grams) => (
              <button
                key={grams}
                type="button"
                onClick={() => setCompareGramsInput(String(grams))}
                className={`nc-focus-ring-dark min-h-[38px] rounded-xl border px-2.5 py-1 font-mono text-xs cursor-pointer transition-colors ${
                  Number(compareGramsInput) === grams
                    ? 'border-lime bg-lime text-forest-night font-semibold'
                    : 'border-clinical-white/20 bg-forest-night text-clinical-white/85 hover:border-lime/60'
                }`}
              >
                {grams} g
              </button>
            ))}
            <input
              type="number"
              min="1"
              max="5000"
              step="any"
              aria-label={t('diet:foodExplorer.detail.customGrams')}
              value={compareGramsInput}
              onChange={(e) => setCompareGramsInput(e.target.value)}
              className="nc-focus-ring-dark min-h-[38px] w-20 rounded-xl border border-clinical-white/20 bg-forest-night px-2.5 font-mono text-xs text-clinical-white"
            />
            <button
              type="button"
              onClick={onClearAll}
              className="nc-focus-ring-dark inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-clinical-white/20 px-3 font-mono text-xs text-clinical-white/80 hover:border-chilli hover:text-chilli cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t('diet:foodExplorer.actions.clearAll')}</span>
            </button>
          </div>
        )}
      </div>

      {comparedFoods.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-clinical-white/20 bg-forest-night/55 px-4 py-4 text-xs text-clinical-white/75">
          {t('diet:foodExplorer.compare.empty')}
        </p>
      ) : !validGrams ? (
        <p className="rounded-2xl border border-chilli/40 bg-chilli/15 px-4 py-3 text-xs text-clinical-white">
          {t('diet:foodExplorer.detail.invalidGrams')}
        </p>
      ) : (
        <div className="w-full max-w-full overflow-x-auto rounded-2xl border border-clinical-white/12 bg-forest-night">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-clinical-white/12 bg-dark-surface/75">
                <th className="w-40 px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-clinical-white/70">
                  Nutrient ({validGrams} g)
                </th>
                {scaledEntries.map(({ food }) => (
                  <th key={food.id} className="min-w-[165px] px-4 py-3 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <p className="font-sans text-xs font-semibold leading-snug text-clinical-white">
                          {food.name}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          <span className="rounded-full bg-clinical-white/10 px-2 py-0.5 font-mono text-[10px] text-lime">
                            {food.source === 'usda_foundation' ? 'Foundation' : 'SR Legacy'}
                          </span>
                          <span className="rounded-full bg-clinical-white/10 px-2 py-0.5 font-mono text-[10px] text-clinical-white/75">
                            {t(`diet:foodExplorer.prepStates.${food.prepState}`, {
                              defaultValue: food.prepState,
                            })}
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onRequestReplace(food.id)}
                          aria-label={`${t('diet:foodExplorer.actions.replace')} ${food.name}`}
                          title={t('diet:foodExplorer.actions.replace')}
                          className="nc-focus-ring-dark inline-flex h-8 w-8 items-center justify-center rounded-lg border border-clinical-white/15 text-clinical-white/75 hover:border-lime hover:text-lime cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveFood(food.id)}
                          aria-label={`${t('diet:foodExplorer.actions.removeCompare')} ${food.name}`}
                          className="nc-focus-ring-dark inline-flex h-8 w-8 items-center justify-center rounded-lg border border-clinical-white/15 text-clinical-white/75 hover:border-chilli hover:text-chilli cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-clinical-white/8">
              {CANONICAL_NUTRIENT_KEYS.map((key) => {
                const numericVals = scaledEntries
                  .map((entry) => entry.scaled.nutrients[key])
                  .filter((v) => typeof v === 'number' && Number.isFinite(v))

                const maxVal =
                  numericVals.length >= 2 ? Math.max(...numericVals) : null
                const allEqual =
                  maxVal !== null &&
                  numericVals.every((v) => v === numericVals[0])

                return (
                  <tr key={key} className="hover:bg-clinical-white/[0.03]">
                    <th
                      scope="row"
                      className="px-4 py-2.5 font-sans font-medium text-clinical-white/80"
                    >
                      {t(`diet:foodExplorer.nutrients.${key}`)}
                    </th>
                    {scaledEntries.map(({ food, scaled }) => {
                      const val = scaled.nutrients[key]
                      const formatted = formatCanonicalNutrient(
                        val,
                        key,
                        t,
                        i18n.language,
                      )
                      const isHighest =
                        !allEqual &&
                        maxVal !== null &&
                        val === maxVal &&
                        val > 0

                      return (
                        <td key={`${food.id}-${key}`} className="px-4 py-2.5 font-mono">
                          {formatted.status === 'unavailable' ? (
                            <span className="text-clinical-white/45">
                              {formatted.display}
                            </span>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <span
                                className={
                                  isHighest
                                    ? 'font-semibold text-lime'
                                    : 'text-clinical-white/90'
                                }
                              >
                                {formatted.display}
                              </span>
                              {isHighest && (
                                <span className="rounded-full bg-lime/15 px-1.5 py-0.5 text-[10px] text-lime">
                                  {t('diet:foodExplorer.compare.highestNote')}
                                </span>
                              )}
                              {formatted.status === 'zero' && (
                                <span className="rounded-full bg-clinical-white/10 px-1.5 py-0.5 text-[10px] text-clinical-white/65">
                                  0
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
