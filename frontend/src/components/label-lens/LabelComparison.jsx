import { useMemo, useState } from 'react'
import { Scale } from 'lucide-react'
import { SAMPLE_FOOD_LABELS } from '../../data/sampleFoodLabels'
import {
  COMPARISON_ROWS,
  compareNormalizedLabels,
  normalizeLabelNutrition,
} from '../../utils/labelCalculations'

const EMPTY_COMPARE_B = {
  productName: '',
  servingSize: '',
  servingUnit: 'g',
  nutrients: {
    energy: '',
    protein: '',
    carbohydrates: '',
    totalSugars: '',
    addedSugars: '',
    totalFat: '',
    saturatedFat: '',
    sodium: '',
  },
}

export function LabelComparison({ activeLabel, activeNormalized }) {
  const defaultSampleB =
    SAMPLE_FOOD_LABELS.find((item) => item.id !== activeLabel?.id) ||
    SAMPLE_FOOD_LABELS[1]

  const [modeB, setModeB] = useState('sample') // 'sample' | 'manual'
  const [selectedSampleId, setSelectedSampleId] = useState(defaultSampleB.id)
  const [manualB, setManualB] = useState(EMPTY_COMPARE_B)
  const [viewBasis, setViewBasis] = useState('per_100') // 'per_100' | 'per_serving'

  const labelB = useMemo(() => {
    if (modeB === 'sample') {
      return (
        SAMPLE_FOOD_LABELS.find((item) => item.id === selectedSampleId) ||
        defaultSampleB
      )
    }

    const size = Number(manualB.servingSize)
    if (!manualB.productName.trim() || !Number.isFinite(size) || size <= 0) {
      return null
    }

    const parsedNutrients = {}
    for (const row of COMPARISON_ROWS) {
      const raw = String(manualB.nutrients[row.key] ?? '').trim()
      if (raw === '') {
        parsedNutrients[row.key] = null
      } else {
        const val = Number(raw)
        parsedNutrients[row.key] = Number.isFinite(val) && val >= 0 ? val : null
      }
    }

    return {
      id: 'manual-b',
      productName: manualB.productName.trim(),
      servingSize: size,
      servingUnit: manualB.servingUnit,
      basis: 'per_serving',
      nutrients: parsedNutrients,
    }
  }, [modeB, selectedSampleId, defaultSampleB, manualB])

  const normB = useMemo(() => normalizeLabelNutrition(labelB), [labelB])
  const comparison = useMemo(
    () =>
      compareNormalizedLabels(activeLabel, activeNormalized, labelB, normB),
    [activeLabel, activeNormalized, labelB, normB],
  )

  if (!activeLabel || !activeNormalized) return null

  const effectiveBasis =
    viewBasis === 'per_100' && comparison.compatibleUnits
      ? 'per_100'
      : 'per_serving'

  return (
    <section
      aria-labelledby="ll-compare-heading"
      className="rounded-3xl border border-clinical-white/12 bg-dark-surface/75 p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            <Scale className="h-3.5 w-3.5" />
            <span>Compare Two Labels</span>
          </span>
          <h2
            id="ll-compare-heading"
            className="mt-1 font-display text-2xl font-medium text-clinical-white"
          >
            Compare two labels.
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-clinical-white/68">
            Side-by-side nutritional comparison is informational only — not a universal ranking of which product is healthier.
          </p>
        </div>

        {/* Comparison Basis Toggle */}
        <div
          role="radiogroup"
          aria-label="Comparison basis"
          className="inline-flex w-fit rounded-full border border-clinical-white/15 bg-night/70 p-0.5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={effectiveBasis === 'per_100'}
            disabled={!comparison.compatibleUnits}
            onClick={() => setViewBasis('per_100')}
            className={`min-h-[36px] rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
              !comparison.compatibleUnits
                ? 'text-clinical-white/30 cursor-not-allowed'
                : effectiveBasis === 'per_100'
                  ? 'bg-lime text-forest-night font-medium cursor-pointer'
                  : 'text-clinical-white/75 hover:text-clinical-white cursor-pointer'
            }`}
          >
            Per 100 {comparison.unitLabel || activeLabel.servingUnit}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={effectiveBasis === 'per_serving'}
            onClick={() => setViewBasis('per_serving')}
            className={`min-h-[36px] rounded-full px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
              effectiveBasis === 'per_serving'
                ? 'bg-lime text-forest-night font-medium'
                : 'text-clinical-white/75 hover:text-clinical-white'
            }`}
          >
            Per serving
          </button>
        </div>
      </div>

      {/* Product B Selector */}
      <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/65 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-clinical-white/70">
            Select second product (Product B)
          </span>
          <div className="inline-flex rounded-full border border-clinical-white/15 bg-night/70 p-0.5">
            <button
              type="button"
              onClick={() => setModeB('sample')}
              className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] cursor-pointer ${
                modeB === 'sample'
                  ? 'bg-lime text-forest-night font-medium'
                  : 'text-clinical-white/75'
              }`}
            >
              Sample product
            </button>
            <button
              type="button"
              onClick={() => setModeB('manual')}
              className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] cursor-pointer ${
                modeB === 'manual'
                  ? 'bg-lime text-forest-night font-medium'
                  : 'text-clinical-white/75'
              }`}
            >
              Custom entry
            </button>
          </div>
        </div>

        {modeB === 'sample' ? (
          <div className="flex flex-wrap gap-2">
            {SAMPLE_FOOD_LABELS.map((sample) => {
              const selected = selectedSampleId === sample.id
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => setSelectedSampleId(sample.id)}
                  className={`nc-focus-ring-dark min-h-[42px] rounded-xl border px-3.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    selected
                      ? 'border-lime bg-leaf/40 text-clinical-white font-semibold'
                      : 'border-clinical-white/14 bg-dark-surface text-clinical-white/78 hover:border-lime/45'
                  }`}
                >
                  {sample.productName} ({sample.servingSize} {sample.servingUnit})
                </button>
              )
            })}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                aria-label="Product B name"
                placeholder="Product B name *"
                value={manualB.productName}
                onChange={(e) =>
                  setManualB((prev) => ({ ...prev, productName: e.target.value }))
                }
                className="nc-focus-ring-dark min-h-[42px] rounded-xl border border-clinical-white/15 bg-dark-surface px-3 text-xs text-clinical-white placeholder:text-clinical-white/40"
              />
              <input
                type="number"
                inputMode="decimal"
                min="0.1"
                step="0.1"
                aria-label="Product B serving size"
                placeholder="Serving size *"
                value={manualB.servingSize}
                onChange={(e) =>
                  setManualB((prev) => ({ ...prev, servingSize: e.target.value }))
                }
                className="nc-focus-ring-dark min-h-[42px] rounded-xl border border-clinical-white/15 bg-dark-surface px-3 font-mono text-xs text-clinical-white placeholder:text-clinical-white/40"
              />
              <select
                aria-label="Product B serving unit"
                value={manualB.servingUnit}
                onChange={(e) =>
                  setManualB((prev) => ({ ...prev, servingUnit: e.target.value }))
                }
                className="nc-focus-ring-dark min-h-[42px] rounded-xl border border-clinical-white/15 bg-dark-surface px-3 font-mono text-xs text-clinical-white"
              >
                <option value="g">grams (g)</option>
                <option value="ml">millilitres (ml)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {COMPARISON_ROWS.map((row) => (
                <div key={row.key}>
                  <label className="block text-[11px] text-clinical-white/70">
                    {row.label} ({row.unit})
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.1"
                    placeholder="—"
                    value={manualB.nutrients[row.key]}
                    onChange={(e) =>
                      setManualB((prev) => ({
                        ...prev,
                        nutrients: {
                          ...prev.nutrients,
                          [row.key]: e.target.value,
                        },
                      }))
                    }
                    className="nc-focus-ring-dark mt-1 min-h-[38px] w-full rounded-lg border border-clinical-white/14 bg-dark-surface px-2.5 font-mono text-xs text-clinical-white placeholder:text-clinical-white/35"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {comparison.ready && !comparison.compatibleUnits && (
        <p className="rounded-xl border border-turmeric/40 bg-turmeric/10 px-4 py-2.5 text-xs text-clinical-white/85">
          Per-100 normalization is disabled because these products use different units ({activeLabel.servingUnit} vs. {labelB.servingUnit}). Showing per-serving values instead.
        </p>
      )}

      {comparison.ready ? (
        <>
          {/* Desktop Comparison Table */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-clinical-white/12">
            <table className="w-full text-left text-xs">
              <thead className="bg-forest-night font-mono text-[11px] uppercase text-clinical-white/70">
                <tr>
                  <th className="px-4 py-3">
                    Nutrient ({effectiveBasis === 'per_100' ? `per 100 ${comparison.unitLabel}` : 'per serving'})
                  </th>
                  <th className="px-4 py-3 text-lime">
                    {activeLabel.productName}
                  </th>
                  <th className="px-4 py-3 text-clinical-white">
                    {labelB.productName}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clinical-white/8 bg-forest-night/45">
                {comparison.rows.map((row) => {
                  const valA =
                    effectiveBasis === 'per_100' ? row.aPer100 : row.aPerServing
                  const valB =
                    effectiveBasis === 'per_100' ? row.bPer100 : row.bPerServing
                  return (
                    <tr key={row.key}>
                      <td className="px-4 py-2.5 font-medium text-clinical-white">
                        {row.label}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-lime">
                        {valA === null ? 'Not provided' : `${valA} ${row.unit}`}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-clinical-white/85">
                        {valB === null ? 'Not provided' : `${valB} ${row.unit}`}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Comparison Cards */}
          <div className="md:hidden grid grid-cols-1 gap-2.5">
            {comparison.rows.map((row) => {
              const valA =
                effectiveBasis === 'per_100' ? row.aPer100 : row.aPerServing
              const valB =
                effectiveBasis === 'per_100' ? row.bPer100 : row.bPerServing
              return (
                <div
                  key={row.key}
                  className="rounded-2xl border border-clinical-white/10 bg-forest-night/55 p-3.5 text-xs"
                >
                  <div className="font-mono text-[11px] uppercase tracking-wider text-clinical-white/60">
                    {row.label} ({effectiveBasis === 'per_100' ? `per 100 ${comparison.unitLabel}` : 'per serving'})
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <div>
                      <span className="block truncate text-[11px] text-clinical-white/70">
                        {activeLabel.productName}
                      </span>
                      <span className="mt-0.5 block font-mono text-sm font-medium text-lime">
                        {valA === null ? '—' : `${valA} ${row.unit}`}
                      </span>
                    </div>
                    <div>
                      <span className="block truncate text-[11px] text-clinical-white/70">
                        {labelB.productName}
                      </span>
                      <span className="mt-0.5 block font-mono text-sm font-medium text-clinical-white">
                        {valB === null ? '—' : `${valB} ${row.unit}`}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/45 p-4 text-xs text-clinical-white/68">
          Enter a product name and positive serving size for Product B above to view the comparison.
        </div>
      )}
    </section>
  )
}
