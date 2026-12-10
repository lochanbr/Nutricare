import { computeLabelEnergyShares } from '../../utils/labelCalculations'
import { NUTRIENT_FIELDS } from '../../utils/labelValidation'

const NUTRIENT_DESCRIPTIONS = {
  energy: {
    explanation: 'Total food energy provided by carbohydrates, protein, and fats.',
    context: 'Measured in kilocalories (kcal) for the selected serving basis.',
  },
  protein: {
    explanation: 'Building blocks for muscle repair, enzymes, and satiety.',
    context: 'Supplies 4 kcal per gram.',
  },
  carbohydrates: {
    explanation: 'Primary everyday fuel including starches, fibre, and sugars.',
    context: 'Supplies 4 kcal per gram.',
  },
  totalSugars: {
    explanation: 'Sum of naturally occurring sugars and added sweeteners.',
    context: 'Includes sugars from fruit, milk, grains, syrups, and cane sugar.',
  },
  addedSugars: {
    explanation: 'Sugars and syrups added during processing or preparation.',
    context: 'Separate from intrinsic sugars inside whole fruits or milk.',
  },
  dietaryFibre: {
    explanation: 'Plant roughage that supports digestion and steady fullness.',
    context: 'Passes largely undigested while feeding beneficial gut bacteria.',
  },
  totalFat: {
    explanation: 'Concentrated energy source that aids fat-soluble vitamin uptake.',
    context: 'Supplies 9 kcal per gram across unsaturated and saturated fats.',
  },
  saturatedFat: {
    explanation: 'A type of fat common in dairy butter, coconut, and palmolein oil.',
    context: 'Nutrition guides encourage balancing it with unsaturated plant oils.',
  },
  transFat: {
    explanation: 'Unsaturated fats altered by industrial hydrogenation or trace natural fat.',
    context: '0 g indicates negligible declared trans fat per serving.',
  },
  sodium: {
    explanation: 'Mineral largely coming from salt and certain sodium-based ingredients.',
    context: 'Measured in milligrams (mg); helps regulate fluid balance.',
  },
}

export function NutritionBreakdown({ label, normalized }) {
  if (!label || !normalized) return null

  const { perServing, per100 } = normalized
  const energyShares = computeLabelEnergyShares(perServing)

  return (
    <section
      aria-labelledby="ll-breakdown-heading"
      className="rounded-3xl border border-clinical-white/12 bg-dark-surface/75 p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            Nutrition Breakdown
          </span>
          <h2
            id="ll-breakdown-heading"
            className="mt-1 font-display text-2xl font-medium text-clinical-white"
          >
            What&apos;s inside your food?
          </h2>
        </div>
        <span className="rounded-full border border-clinical-white/14 bg-forest-night px-3 py-1 font-mono text-[11px] text-clinical-white/75">
          Per serving ({label.servingSize} {label.servingUnit})
        </span>
      </div>

      {/* Macro Calorie Share Bar (neutral visual distribution, not a health score) */}
      {energyShares && (
        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/70 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[11px] uppercase tracking-wider text-clinical-white/70">
              Macronutrient Energy Share
            </span>
            <span className="font-mono text-[11px] text-clinical-white/55">
              Protein {energyShares.proteinPct}% · Carbs {energyShares.carbsPct}% · Fat {energyShares.fatPct}%
            </span>
          </div>

          <div
            role="img"
            aria-label={`Macronutrient energy share: ${energyShares.proteinPct}% protein, ${energyShares.carbsPct}% carbohydrates, ${energyShares.fatPct}% fat`}
            className="flex h-3 w-full overflow-hidden rounded-full bg-night/70"
          >
            <div
              style={{ width: `${energyShares.proteinPct}%` }}
              className="bg-lime transition-all duration-300"
            />
            <div
              style={{ width: `${energyShares.carbsPct}%` }}
              className="bg-turmeric transition-all duration-300"
            />
            <div
              style={{ width: `${energyShares.fatPct}%` }}
              className="bg-[#56B881] transition-all duration-300"
            />
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-clinical-white/65">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-lime" />
              Protein {energyShares.proteinPct}%
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-turmeric" />
              Carbohydrates {energyShares.carbsPct}%
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#56B881]" />
              Total Fat {energyShares.fatPct}%
            </span>
          </div>
        </div>
      )}

      {/* 10 Nutrient Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {NUTRIENT_FIELDS.map((field) => {
          const val = perServing[field.key]
          const per100Val = per100[field.key]
          const copy = NUTRIENT_DESCRIPTIONS[field.key]
          const isUnavailable = val === null || val === undefined

          return (
            <article
              key={field.key}
              className="flex flex-col justify-between rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-clinical-white">
                    {field.label}
                  </h3>
                  {isUnavailable ? (
                    <span className="rounded-full bg-clinical-white/8 px-2 py-0.5 font-mono text-[10px] text-clinical-white/50">
                      Not provided
                    </span>
                  ) : (
                    <span className="font-mono text-base font-medium text-lime">
                      {val} {field.unit}
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-clinical-white/74">
                  {copy.explanation}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-clinical-white/8 pt-2 text-[11px] text-clinical-white/55">
                <span>{copy.context}</span>
                {!isUnavailable && (
                  <span className="font-mono text-clinical-white/70">
                    {per100Val} {field.unit} / 100{label.servingUnit}
                  </span>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
