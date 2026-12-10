import { motion } from 'framer-motion'
import { Armchair, Bike, Check, Flame, Footprints, Zap } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ACTIVITY_LEVEL_OPTIONS } from '../../data/energyCalculatorData'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { calculateBmr, calculateTdee, roundCalories } from '../../utils/calorieCalculations'
import { ORGANIC_EASE } from '../animations/motionTokens'

const ACTIVITY_I18N_KEY = {
  sedentary: 'sedentary',
  lightly_active: 'light',
  moderately_active: 'moderate',
  very_active: 'very',
  extra_active: 'extra',
}

const ACTIVITY_ICONS = {
  sedentary: Armchair,
  lightly_active: Footprints,
  moderately_active: Bike,
  very_active: Flame,
  extra_active: Zap,
}

export function LifestyleStep({ value, onChange, normalized, formulaRef }) {
  const { t } = useTranslation('journey')
  const prefersReduced = useReducedMotionPreference()

  const activeOption =
    ACTIVITY_LEVEL_OPTIONS.find((item) => item.id === value) ||
    ACTIVITY_LEVEL_OPTIONS[2]

  const previewBmr =
    normalized?.age && normalized?.heightCm && normalized?.weightKg
      ? calculateBmr({
          age: normalized.age,
          heightCm: normalized.heightCm,
          weightKg: normalized.weightKg,
          formulaRef,
        })
      : null

  const previewTdee = previewBmr ? roundCalories(calculateTdee(previewBmr, value)) : null

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-7 space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-lime">
            {t('steps.lifestyle')}
          </p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-clinical-white sm:text-4xl">
            {t('lifestyle.heading')}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-clinical-white/75">
            {t('lifestyle.body')}
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Daily activity level"
          className="space-y-3"
        >
          {ACTIVITY_LEVEL_OPTIONS.map((option) => {
            const isSelected = value === option.id
            const Icon = ACTIVITY_ICONS[option.id] || Footprints

            return (
              <motion.button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onChange(option.id)}
                whileTap={prefersReduced ? undefined : { scale: 0.99 }}
                transition={{ duration: 0.16, ease: ORGANIC_EASE }}
                className={`nc-focus-ring-dark flex min-h-[64px] w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-lime/80 bg-leaf/40 text-clinical-white'
                    : 'border-clinical-white/12 bg-dark-surface/75 text-clinical-white/85 hover:border-clinical-white/30 hover:bg-dark-surface'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                      isSelected
                        ? 'border-lime/60 bg-lime/15 text-lime'
                        : 'border-clinical-white/12 bg-forest-night/70 text-clinical-white/70'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold">
                        {t(`lifestyle.options.${ACTIVITY_I18N_KEY[option.id] || 'moderate'}.label`, { defaultValue: option.label })}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                          isSelected
                            ? 'bg-lime/20 text-lime'
                            : 'bg-clinical-white/8 text-clinical-white/55'
                        }`}
                      >
                        {option.multiplier}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-clinical-white/68">
                      {option.description}
                    </p>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isSelected
                      ? 'border-lime bg-lime text-forest-night'
                      : 'border-clinical-white/25 bg-transparent'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Desktop contextual preview */}
      <aside className="hidden lg:block lg:col-span-5 rounded-3xl border border-clinical-white/12 bg-dark-surface/65 p-6 space-y-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-lime">
            Movement Multiplier
          </span>
          <h2 className="mt-2 font-display text-xl font-medium text-clinical-white">
            {activeOption.label} ({activeOption.multiplier})
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-clinical-white/70">
            {activeOption.description}
          </p>
        </div>

        {previewBmr && previewTdee && (
          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/80 p-4 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between text-clinical-white/70">
              <span>Resting (BMR)</span>
              <span>{roundCalories(previewBmr).toLocaleString('en-US')} kcal</span>
            </div>
            <div className="flex items-center justify-between text-clinical-white/70">
              <span>Multiplier</span>
              <span>× {activeOption.multiplier.replace('×', '')}</span>
            </div>
            <div className="h-px bg-clinical-white/12" />
            <div className="flex items-center justify-between text-lime font-medium">
              <span>Estimated TDEE</span>
              <span>{previewTdee.toLocaleString('en-US')} kcal/day</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
