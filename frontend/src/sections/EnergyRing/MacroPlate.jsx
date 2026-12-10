import { useState } from 'react'
import { motion } from 'framer-motion'
import { ORGANIC_EASE } from '../../components/animations/motionTokens'
import { MACRO_METADATA } from '../../data/energyCalculatorData'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'

const PLATE_RADIUS = 54
const PLATE_CIRCUMFERENCE = 2 * Math.PI * PLATE_RADIUS

export function MacroPlate({ macros, canCalculate }) {
  const prefersReduced = useReducedMotionPreference()
  const [activeMacroId, setActiveMacroId] = useState(null)

  if (!canCalculate || !macros || macros.length === 0) {
    return null
  }

  const segments = macros.map((macro, index) => {
    const startPercent = macros
      .slice(0, index)
      .reduce((sum, item) => sum + item.percent, 0)
    const gapPercent = 1.6
    const drawPercent = Math.max(0, macro.percent - gapPercent)
    const dashLength = (drawPercent / 100) * PLATE_CIRCUMFERENCE
    const dashOffset = -((startPercent / 100) * PLATE_CIRCUMFERENCE)
    return {
      ...macro,
      meta: MACRO_METADATA[macro.id],
      dashLength,
      dashOffset,
    }
  })

  return (
    <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface/70 p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            Macro Plate
          </p>
          <h3 className="mt-1 font-display text-xl font-medium text-clinical-white sm:text-2xl">
            How your energy is distributed.
          </h3>
        </div>
        <span className="rounded-full border border-clinical-white/12 bg-forest-night px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-clinical-white/65">
          General starting estimate
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
        {/* Plate-inspired SVG ring */}
        <div className="sm:col-span-4 flex justify-center">
          <div className="relative h-36 w-36">
            <svg
              viewBox="0 0 140 140"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label="Macro Plate distribution: 25% Protein, 45% Carbohydrates, 30% Fats"
            >
              <circle
                cx="70"
                cy="70"
                r={PLATE_RADIUS}
                fill="none"
                stroke="rgba(251, 253, 251, 0.08)"
                strokeWidth="12"
              />
              {segments.map((seg) => {
                const isFocused = activeMacroId === seg.id
                return (
                  <motion.circle
                    key={seg.id}
                    cx="70"
                    cy="70"
                    r={PLATE_RADIUS}
                    fill="none"
                    stroke={seg.meta.color}
                    strokeWidth={isFocused ? 14 : 11}
                    strokeLinecap="round"
                    strokeDasharray={`${seg.dashLength} ${PLATE_CIRCUMFERENCE}`}
                    strokeDashoffset={seg.dashOffset}
                    initial={false}
                    animate={{
                      strokeWidth: isFocused ? 14 : 11,
                      opacity: activeMacroId && !isFocused ? 0.55 : 1,
                    }}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { duration: 0.35, ease: ORGANIC_EASE }
                    }
                  />
                )
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-[10px] uppercase tracking-wider text-clinical-white/55">
                Balance
              </span>
              <span className="font-display text-base font-medium text-clinical-white">
                100%
              </span>
            </div>
          </div>
        </div>

        {/* Three macronutrient breakdowns */}
        <div className="sm:col-span-8 space-y-2.5">
          {segments.map((seg) => {
            const isFocused = activeMacroId === seg.id
            const rangeText =
              seg.minGrams !== seg.maxGrams
                ? `${seg.minGrams}–${seg.maxGrams} g`
                : `~${seg.grams} g`

            return (
              <div
                key={seg.id}
                onMouseEnter={() => setActiveMacroId(seg.id)}
                onMouseLeave={() => setActiveMacroId(null)}
                className={`rounded-2xl border p-3 transition-colors duration-200 ${
                  isFocused
                    ? 'border-clinical-white/30 bg-forest-night/90'
                    : 'border-clinical-white/10 bg-forest-night/55'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: seg.meta.color }}
                      className="h-2.5 w-2.5 rounded-full"
                    />
                    <span className="text-sm font-semibold text-clinical-white">
                      {seg.meta.name}
                    </span>
                    <span className="rounded-full bg-clinical-white/8 px-2 py-0.5 font-mono text-[11px] text-clinical-white/75">
                      {seg.percent}%
                    </span>
                  </div>

                  <span className="font-mono text-sm font-medium text-lime">
                    {rangeText}/day
                  </span>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-clinical-white/65">
                  {seg.meta.role}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      <p className="mt-4 border-t border-clinical-white/10 pt-3 text-[11px] leading-relaxed text-clinical-white/58">
        Calculated using an illustrative balanced split (25% protein, 45% carbohydrates, 30% fats) at 4 kcal/g for protein &amp; carbs and 9 kcal/g for fats. This is a general starting estimate, not a personalized medical prescription.
      </p>
    </div>
  )
}
