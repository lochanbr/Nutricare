import { Edit3, RotateCcw } from 'lucide-react'
import { buildNutritionalInsights } from '../../utils/labelCalculations'
import { parseIngredientsList } from '../../utils/labelValidation'

export function LabelSummary({
  label,
  normalized,
  onEditInputs,
  onReset,
}) {
  if (!label || !normalized) return null

  const { perServing, missingKeys } = normalized
  const insights = buildNutritionalInsights(
    normalized.perServing,
    normalized.per100,
    label.servingUnit,
  )
  const ingredients = parseIngredientsList(label.ingredientsText)

  return (
    <section
      aria-labelledby="ll-summary-heading"
      className="rounded-3xl border border-lime/30 bg-leaf/20 p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            Label Summary
          </span>
          <h2
            id="ll-summary-heading"
            className="mt-1 font-display text-2xl font-medium text-clinical-white"
          >
            Your label, understood.
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onEditInputs}
            className="nc-focus-ring-dark inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-clinical-white/20 bg-dark-surface px-3.5 py-1.5 font-mono text-xs text-clinical-white hover:border-lime/55 hover:text-lime cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit Inputs</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="nc-focus-ring-dark inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-clinical-white/20 bg-dark-surface px-3.5 py-1.5 font-mono text-xs text-clinical-white hover:border-chilli/70 hover:text-chilli cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Analysis</span>
          </button>
        </div>
      </div>

      {/* Product Header Metrics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/75 p-3.5">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-clinical-white/55">
            Product
          </span>
          <span className="mt-1 block font-display text-base font-medium text-clinical-white">
            {label.productName}
          </span>
          {label.isSample && (
            <span className="mt-0.5 block font-mono text-[10px] text-lime">
              Illustrative sample
            </span>
          )}
        </div>

        <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/75 p-3.5">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-clinical-white/55">
            Serving Size
          </span>
          <span className="mt-1 block font-mono text-base font-medium text-clinical-white">
            {label.servingSize} {label.servingUnit}
          </span>
        </div>

        <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/75 p-3.5">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-clinical-white/55">
            Energy per Serving
          </span>
          <span className="mt-1 block font-mono text-base font-medium text-lime">
            {perServing.energy === null ? 'Not provided' : `${perServing.energy} kcal`}
          </span>
        </div>
      </div>

      {/* Key Observations, Ingredients, Allergens & Missing Info */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4 space-y-1.5">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-lime">
            Main Observations
          </span>
          {insights.length > 0 ? (
            <ul className="space-y-1 text-clinical-white/80">
              {insights.slice(0, 3).map((ins) => (
                <li key={ins.id}>• {ins.statement}</li>
              ))}
            </ul>
          ) : (
            <p className="text-clinical-white/60">No nutrient observations available.</p>
          )}
        </div>

        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4 space-y-2">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-lime">
              Ingredient Highlights
            </span>
            <p className="mt-1 text-clinical-white/80">
              {ingredients.length > 0
                ? `Primary ingredients: ${ingredients.slice(0, 3).join(', ')} (${ingredients.length} total listed).`
                : 'No ingredient list supplied.'}
            </p>
          </div>

          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-turmeric">
              Supplied Allergens
            </span>
            <p className="mt-0.5 text-clinical-white/80">
              {label.allergens?.trim()
                ? label.allergens
                : 'None specified in this entry.'}
            </p>
          </div>
        </div>
      </div>

      {missingKeys.length > 0 && (
        <p className="font-mono text-[11px] text-clinical-white/60">
          Missing / unavailable fields (not treated as zero): {missingKeys.join(', ')}.
        </p>
      )}
    </section>
  )
}
