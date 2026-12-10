import { useState } from 'react'
import { getActiveSlotIds } from '../../utils/mealFiltering'
import {
  calculateDailyTotals,
  calculatePlannedMacroShares,
} from '../../utils/mealNutritionCalculations'

const NUTRIENT_ROLES = [
  {
    id: 'calories',
    label: 'Calories',
    unit: 'kcal',
    role: 'Measures total daily food energy supporting breathing, organ upkeep, work, and exercise.',
  },
  {
    id: 'protein',
    label: 'Protein',
    unit: 'g',
    role: 'Supplies amino acids for muscle maintenance, enzymes, immunity, and lasting meal fullness.',
  },
  {
    id: 'carbs',
    label: 'Carbohydrates',
    unit: 'g',
    role: 'Primary fuel for brain focus and physical movement, best drawn from grains, millets, pulses, and fruit.',
  },
  {
    id: 'fat',
    label: 'Fat',
    unit: 'g',
    role: 'Supports hormone synthesis, cell membranes, and absorption of Vitamins A, D, E, and K.',
  },
  {
    id: 'fibre',
    label: 'Fibre',
    unit: 'g',
    role: 'Plant roughage from pulses, vegetables, and whole grains that slows glucose rise and supports gut health.',
  },
]

const RING_R = 54
const RING_C = 2 * Math.PI * RING_R

export function NutritionSummary({
  activeDay,
  dayMeals,
  preferences,
  energyProfile,
  canShowTarget,
}) {
  const [selectedNutrientId, setSelectedNutrientId] = useState('protein')

  const activeSlotIds = getActiveSlotIds(preferences)
  const totals = calculateDailyTotals(dayMeals, { activeSlotIds })
  const shares = calculatePlannedMacroShares(totals)
  const targetKcal =
    canShowTarget && energyProfile ? energyProfile.goalTarget.midpoint : null

  const ratio = targetKcal
    ? Math.min(1, Math.max(0.08, totals.calories / targetKcal))
    : 0.72
  const strokeDashoffset = RING_C * (1 - ratio)

  const selectedInfo =
    NUTRIENT_ROLES.find((n) => n.id === selectedNutrientId) || NUTRIENT_ROLES[0]

  const valuesMap = {
    calories: totals.calories,
    protein: totals.protein,
    carbs: totals.carbs,
    fat: totals.fat,
    fibre: totals.fibre,
  }

  return (
    <section
      aria-labelledby="dp-nutrition-heading"
      className="rounded-3xl border border-clinical-white/14 bg-forest-night p-5 sm:p-7 text-clinical-white space-y-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            Nutrition Breakdown · {activeDay}
          </span>
          <h2
            id="dp-nutrition-heading"
            className="mt-1 font-display text-2xl font-medium text-clinical-white sm:text-3xl"
          >
            Interactive daily nutrition summary.
          </h2>
        </div>
        <span className="font-mono text-[11px] text-clinical-white/60">
          Tap any nutrient to understand its role
        </span>
      </div>

      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Circular Calorie Progress Indicator */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center rounded-2xl border border-clinical-white/12 bg-dark-surface/80 p-5">
          <div className="relative h-36 w-36">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={RING_R}
                fill="none"
                stroke="rgba(251, 253, 251, 0.1)"
                strokeWidth="10"
              />
              <circle
                cx="70"
                cy="70"
                r={RING_R}
                fill="none"
                stroke="#B7F34A"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={RING_C}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-[10px] uppercase text-clinical-white/55">
                Planned
              </span>
              <span className="font-display text-2xl font-semibold text-clinical-white">
                {totals.calories}
              </span>
              <span className="font-mono text-[10px] text-lime">
                {targetKcal ? `/ ${targetKcal} kcal` : 'kcal est.'}
              </span>
            </div>
          </div>

          {/* Macro distribution bar */}
          <div className="mt-4 w-full space-y-2">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-night">
              <div style={{ width: `${shares.proteinPct}%` }} className="bg-lime" />
              <div style={{ width: `${shares.carbsPct}%` }} className="bg-turmeric" />
              <div style={{ width: `${shares.fatPct}%` }} className="bg-[#56B881]" />
            </div>
            <div className="flex justify-between font-mono text-[10px] text-clinical-white/65">
              <span>P {shares.proteinPct}%</span>
              <span>C {shares.carbsPct}%</span>
              <span>F {shares.fatPct}%</span>
            </div>
          </div>
        </div>

        {/* Clickable Nutrient Role Cards */}
        <div className="lg:col-span-8 space-y-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {NUTRIENT_ROLES.map((item) => {
              const isSelected = item.id === selectedNutrientId
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedNutrientId(item.id)}
                  className={`nc-focus-ring-dark min-h-[70px] rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-lime bg-leaf/45'
                      : 'border-clinical-white/12 bg-dark-surface/70 hover:border-lime/45'
                  }`}
                >
                  <span className="block font-mono text-[10px] uppercase text-clinical-white/60">
                    {item.label}
                  </span>
                  <span className="mt-1 block font-mono text-base font-semibold text-lime">
                    {valuesMap[item.id]} {item.unit}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/75 p-4 space-y-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-lime">
              Role of {selectedInfo.label}
            </span>
            <p className="text-sm leading-relaxed text-clinical-white/84">
              {selectedInfo.role}
            </p>
          </div>

          <p className="text-[11px] leading-relaxed text-clinical-white/60">
            Meal nutrition values are calculated estimates from ICMR-NIN and USDA FoodData Central references and can vary with actual portion sizes, ingredients, and home cooking oil or preparation methods.
          </p>
        </div>
      </div>
    </section>
  )
}
