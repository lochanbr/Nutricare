import { buildNutritionalInsights } from '../../utils/labelCalculations'

export function NutritionInsights({ label, normalized }) {
  if (!label || !normalized) return null

  const insights = buildNutritionalInsights(
    normalized.perServing,
    normalized.per100,
    label.servingUnit,
  )

  return (
    <section
      aria-labelledby="ll-insights-heading"
      className="rounded-3xl border border-clinical-white/12 bg-dark-surface/75 p-5 sm:p-6 space-y-4"
    >
      <div>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
          Nutritional Context
        </span>
        <h2
          id="ll-insights-heading"
          className="mt-1 font-display text-2xl font-medium text-clinical-white"
        >
          Things worth noticing.
        </h2>
      </div>

      {insights.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {insights.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-clinical-white/10 bg-forest-night/65 p-4 space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    item.tone === 'positive'
                      ? 'bg-lime'
                      : item.tone === 'attention'
                        ? 'bg-turmeric'
                        : 'bg-clinical-white/45'
                  }`}
                />
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-clinical-white/75">
                  {item.title}
                </h3>
              </div>

              <p className="text-sm font-medium leading-snug text-clinical-white">
                {item.statement}
              </p>
              <p className="text-xs leading-relaxed text-clinical-white/62">
                {item.context}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <p className="text-xs text-clinical-white/65">
          Add nutrient numbers such as sugar, sodium, saturated fat, protein, or fibre to see descriptive nutritional observations.
        </p>
      )}
    </section>
  )
}
