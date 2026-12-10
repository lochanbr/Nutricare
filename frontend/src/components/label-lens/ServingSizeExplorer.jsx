import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { scaleNutrientsForServings } from '../../utils/labelCalculations'
import { NUTRIENT_FIELDS } from '../../utils/labelValidation'

const QUICK_SERVINGS = [0.5, 1, 1.5, 2, 3]

export function ServingSizeExplorer({ label, normalized }) {
  const [servingsCount, setServingsCount] = useState(1)

  if (!label || !normalized) return null

  const scaled = scaleNutrientsForServings(normalized.perServing, servingsCount)
  const totalAmount = Math.round(label.servingSize * servingsCount * 10) / 10

  const updateServings = (next) => {
    const clamped = Math.min(20, Math.max(0.5, Math.round(next * 2) / 2))
    setServingsCount(clamped)
  }

  return (
    <section
      aria-labelledby="ll-serving-heading"
      className="rounded-3xl border border-clinical-white/12 bg-dark-surface/75 p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            Serving Size Explorer
          </span>
          <h2
            id="ll-serving-heading"
            className="mt-1 font-display text-2xl font-medium text-clinical-white"
          >
            Adjust how much you eat.
          </h2>
        </div>

        {label.servingsPerPackage && (
          <span className="rounded-full border border-clinical-white/14 bg-forest-night px-3 py-1 font-mono text-[11px] text-clinical-white/75">
            {label.servingsPerPackage} servings per package
          </span>
        )}
      </div>

      {/* Interactive Serving Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-clinical-white/12 bg-forest-night/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="block font-mono text-[11px] uppercase tracking-wider text-clinical-white/65">
            Servings you plan to eat
          </span>
          <p className="mt-0.5 font-mono text-sm text-lime">
            {servingsCount} {servingsCount === 1 ? 'serving' : 'servings'} ({totalAmount} {label.servingUnit})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-clinical-white/16 bg-dark-surface p-1">
            <button
              type="button"
              aria-label="Decrease servings"
              onClick={() => updateServings(servingsCount - 0.5)}
              disabled={servingsCount <= 0.5}
              className="nc-focus-ring-dark inline-flex h-9 w-9 items-center justify-center rounded-full text-clinical-white hover:bg-clinical-white/10 disabled:opacity-35 cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[44px] text-center font-mono text-sm font-medium text-clinical-white">
              {servingsCount}×
            </span>
            <button
              type="button"
              aria-label="Increase servings"
              onClick={() => updateServings(servingsCount + 0.5)}
              disabled={servingsCount >= 20}
              className="nc-focus-ring-dark inline-flex h-9 w-9 items-center justify-center rounded-full text-clinical-white hover:bg-clinical-white/10 disabled:opacity-35 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_SERVINGS.map((count) => (
              <button
                key={count}
                type="button"
                aria-pressed={servingsCount === count}
                onClick={() => setServingsCount(count)}
                className={`nc-focus-ring-dark min-h-[36px] rounded-full border px-2.5 font-mono text-xs transition-colors cursor-pointer ${
                  servingsCount === count
                    ? 'border-lime bg-lime text-forest-night font-medium'
                    : 'border-clinical-white/16 bg-dark-surface text-clinical-white/75 hover:border-lime/50'
                }`}
              >
                {count}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison Grid: Your Portion vs Per 1 Serving vs Per 100 g/ml */}
      <div className="overflow-x-auto rounded-2xl border border-clinical-white/10">
        <table className="w-full text-left text-xs">
          <thead className="bg-forest-night text-clinical-white/70 font-mono text-[11px] uppercase">
            <tr>
              <th className="px-4 py-3">Nutrient</th>
              <th className="px-3 py-3 text-lime">
                Your {servingsCount}× ({totalAmount} {label.servingUnit})
              </th>
              <th className="px-3 py-3">
                Per 1 serving ({label.servingSize} {label.servingUnit})
              </th>
              <th className="px-4 py-3">Per 100 {label.servingUnit}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-clinical-white/8 bg-forest-night/45">
            {NUTRIENT_FIELDS.map((field) => {
              const sVal = scaled?.[field.key]
              const oneVal = normalized.perServing[field.key]
              const p100Val = normalized.per100[field.key]
              return (
                <tr key={field.key}>
                  <td className="px-4 py-2.5 font-medium text-clinical-white">
                    {field.label}
                  </td>
                  <td className="px-3 py-2.5 font-mono font-medium text-lime">
                    {sVal === null ? '—' : `${sVal} ${field.unit}`}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-clinical-white/80">
                    {oneVal === null ? '—' : `${oneVal} ${field.unit}`}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-clinical-white/70">
                    {p100Val === null ? '—' : `${p100Val} ${field.unit}`}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs leading-relaxed text-clinical-white/65">
        <strong className="font-medium text-clinical-white/85">
          Per serving vs. per 100 {label.servingUnit}:
        </strong>{' '}
        Per-serving numbers show what you consume in one manufacturer-defined portion ({label.servingSize} {label.servingUnit}), whereas per-100 {label.servingUnit} standardizes density so different products using the same unit can be compared fairly.
      </p>
    </section>
  )
}
