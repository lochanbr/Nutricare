import { motion } from 'framer-motion'
import { AlertTriangle, Check, Compass, Leaf, Sprout } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'

const GOAL_CARDS = [
  {
    id: 'lose',
    label: 'Lose Weight',
    badge: '−300 to −500 kcal estimate',
    description:
      'Build healthier habits and work toward a sustainable weight goal.',
    icon: Leaf,
  },
  {
    id: 'maintain',
    label: 'Maintain Weight',
    badge: 'Estimated TDEE',
    description:
      'Understand and maintain your estimated daily energy needs.',
    icon: Compass,
  },
  {
    id: 'gain',
    label: 'Gain Weight',
    badge: '+200 to +300 kcal estimate',
    description:
      'Support gradual weight gain and strength development.',
    icon: Sprout,
  },
]

export function GoalsStep({ value, onChange, isUnderweight }) {
  const { t } = useTranslation('journey')
  const prefersReduced = useReducedMotionPreference()

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-7 space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-lime">
            {t('steps.goals')}
          </p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-clinical-white sm:text-4xl">
            {t('goals.heading')}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-clinical-white/75">
            {t(`goals.options.${value || 'maintain'}.desc`, { defaultValue: 'Choose a pace that supports your everyday energy without extreme restriction.' })}
          </p>
        </div>

        {/* Underweight gentle safeguard */}
        {isUnderweight && (
          <div
            role="status"
            className="rounded-2xl border border-turmeric/45 bg-turmeric/14 p-4 text-clinical-white"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-turmeric" />
              <div>
                <h2 className="font-display text-base font-medium">
                  {t('goals.underweightBlock')}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-clinical-white/80">
                  Based on the height and weight you entered, a calorie-deficit target is not appropriate right now. This is a supportive safety check rather than a medical diagnosis—we recommend consulting a qualified healthcare professional for tailored guidance.
                </p>
              </div>
            </div>
          </div>
        )}

        <div
          role="radiogroup"
          aria-label="Health goals"
          className="space-y-3.5"
        >
          {GOAL_CARDS.map((goal) => {
            const isDisabled = goal.id === 'lose' && isUnderweight
            const isSelected = value === goal.id && !isDisabled
            const Icon = goal.icon

            return (
              <motion.button
                key={goal.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-disabled={isDisabled}
                disabled={isDisabled}
                onClick={() => !isDisabled && onChange(goal.id)}
                whileTap={prefersReduced || isDisabled ? undefined : { scale: 0.99 }}
                transition={{ duration: 0.16, ease: ORGANIC_EASE }}
                className={`nc-focus-ring-dark flex min-h-[76px] w-full items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5 text-left transition-colors ${
                  isDisabled
                    ? 'border-clinical-white/10 bg-dark-surface/35 text-clinical-white/40 cursor-not-allowed'
                    : isSelected
                      ? 'border-lime/80 bg-leaf/40 text-clinical-white cursor-pointer'
                      : 'border-clinical-white/12 bg-dark-surface/75 text-clinical-white/85 hover:border-clinical-white/30 hover:bg-dark-surface cursor-pointer'
                }`}
              >
                <div className="flex items-start gap-4">
                  <span
                    className={`mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-colors ${
                      isDisabled
                        ? 'border-clinical-white/10 bg-night/40 text-clinical-white/30'
                        : isSelected
                          ? 'border-lime/65 bg-lime/15 text-lime'
                          : 'border-clinical-white/14 bg-forest-night/70 text-clinical-white/75'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-lg font-medium">
                        {t(`goals.options.${goal.id}.label`, { defaultValue: goal.label })}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                          isDisabled
                            ? 'bg-clinical-white/5 text-clinical-white/35'
                            : isSelected
                              ? 'bg-lime/20 text-lime'
                              : 'bg-clinical-white/8 text-clinical-white/60'
                        }`}
                      >
                        {isDisabled ? 'Unavailable below BMI 18.5' : goal.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed opacity-80">
                      {goal.description}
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

      {/* Desktop contextual card */}
      <aside className="hidden lg:block lg:col-span-5 rounded-3xl border border-clinical-white/12 bg-dark-surface/65 p-6 space-y-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-lime">
          Balanced Approach
        </span>
        <h2 className="font-display text-xl font-medium text-clinical-white">
          Ranges, not rigid rules
        </h2>
        <p className="text-sm leading-relaxed text-clinical-white/70">
          Your body&apos;s true daily burn shifts naturally from day to day. NutriCare gives you a calm estimated range rather than demanding exact calorie perfection.
        </p>
      </aside>
    </div>
  )
}
