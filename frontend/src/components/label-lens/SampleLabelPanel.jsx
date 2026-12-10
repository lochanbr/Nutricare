import { Check, Sparkles } from 'lucide-react'
import { SAMPLE_FOOD_LABELS } from '../../data/sampleFoodLabels'

export function SampleLabelPanel({ activeLabelId, onSelectSample }) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/60 p-4">
        <span className="font-mono text-[11px] uppercase tracking-wider text-lime">
          Illustrative Sample Data
        </span>
        <p className="mt-1 text-xs leading-relaxed text-clinical-white/75">
          Load a realistic sample packaged food label with one click to explore how Label Lens breaks down serving sizes, nutrients, and ingredients.
        </p>
      </div>

      <div className="space-y-3">
        {SAMPLE_FOOD_LABELS.map((sample) => {
          const isActive = activeLabelId === sample.id
          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample)}
              className={`nc-focus-ring-dark w-full rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                isActive
                  ? 'border-lime/80 bg-leaf/40 text-clinical-white'
                  : 'border-clinical-white/14 bg-dark-surface/75 text-clinical-white/88 hover:border-lime/45'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-lime">
                    <Sparkles className="h-3 w-3" />
                    <span>{sample.sampleLabel}</span>
                  </span>
                  <h3 className="mt-1 font-display text-lg font-medium">
                    {sample.productName}
                  </h3>
                  <p className="mt-0.5 text-xs text-clinical-white/65">
                    {sample.brandName} · Serving: {sample.servingSize} {sample.servingUnit} ({sample.servingsPerPackage} servings/pack)
                  </p>
                </div>

                <span
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                    isActive
                      ? 'border-lime bg-lime text-forest-night'
                      : 'border-clinical-white/25'
                  }`}
                >
                  {isActive && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px]">
                <span className="rounded-full bg-night/55 px-2.5 py-1 text-clinical-white/80">
                  {sample.nutrients.energy} kcal
                </span>
                <span className="rounded-full bg-night/55 px-2.5 py-1 text-clinical-white/80">
                  Protein {sample.nutrients.protein} g
                </span>
                <span className="rounded-full bg-night/55 px-2.5 py-1 text-clinical-white/80">
                  Sugars {sample.nutrients.totalSugars} g
                </span>
                <span className="rounded-full bg-night/55 px-2.5 py-1 text-clinical-white/80">
                  Sodium {sample.nutrients.sodium} mg
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
