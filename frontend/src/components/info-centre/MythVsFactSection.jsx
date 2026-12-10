import { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MYTH_VS_FACT_ITEMS } from '../../data/infoCentreData'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'

export function MythVsFactSection() {
  const { t } = useTranslation(['health', 'common'])
  const prefersReduced = useReducedMotionPreference()
  const [activeIndex, setActiveIndex] = useState(0)
  const [guesses, setGuesses] = useState({})

  const item = MYTH_VS_FACT_ITEMS[activeIndex]
  const userGuess = guesses[item.id] || null
  const isRevealed = Boolean(userGuess)
  const isCorrect = userGuess === item.answer

  const handleSelectGuess = (choice) => {
    setGuesses((prev) => ({ ...prev, [item.id]: choice }))
  }

  return (
    <section
      id="myth-vs-fact"
      aria-labelledby="ic-myth-heading"
      className="scroll-mt-16 border-t border-clinical-white/10 bg-forest-night py-14 text-clinical-white sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-lime">
              {t('health:infoCentre.mythVsFact')}
            </p>
            <h2
              id="ic-myth-heading"
              className="mt-2 font-display text-3xl font-medium tracking-tight text-clinical-white sm:text-4xl"
            >
              {t('health:infoCentre.mythVsFact')}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setGuesses({})}
            className="nc-focus-ring-dark inline-flex w-fit min-h-[40px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface px-3.5 py-1.5 font-mono text-xs text-clinical-white/80 hover:border-lime/55 hover:text-lime cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('common:actions.reset')}</span>
          </button>
        </div>

        {/* Statement selector pills */}
        <div
          role="tablist"
          aria-label="Myth versus fact statements"
          className="flex flex-wrap gap-2"
        >
          {MYTH_VS_FACT_ITEMS.map((entry, idx) => {
            const answered = Boolean(guesses[entry.id])
            const selected = idx === activeIndex
            return (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveIndex(idx)}
                className={`nc-focus-ring-dark min-h-[40px] rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                  selected
                    ? 'border-lime bg-lime text-forest-night font-semibold'
                    : answered
                      ? 'border-lime/45 bg-leaf/35 text-clinical-white'
                      : 'border-clinical-white/15 bg-dark-surface text-clinical-white/75 hover:border-lime/45'
                }`}
              >
                0{idx + 1}
              </button>
            )
          })}
        </div>

        {/* Interactive Statement Card */}
        <motion.div
          key={item.id}
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: ORGANIC_EASE }}
          className="grid grid-cols-1 gap-6 rounded-3xl border border-clinical-white/14 bg-dark-surface/80 p-5 sm:p-8 lg:grid-cols-12"
        >
          {/* Left: Prompt + Myth/Fact Buttons */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-lime">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Statement 0{activeIndex + 1}</span>
              </span>
              <h3 className="mt-3 font-display text-2xl font-medium leading-snug text-clinical-white sm:text-[1.85rem]">
                &ldquo;{item.statement}&rdquo;
              </h3>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-clinical-white/60">
                What do you think?
              </p>
              <div className="grid grid-cols-2 gap-3">
                {['myth', 'fact'].map((choice) => {
                  const chosen = userGuess === choice
                  const isRightChoice = isRevealed && item.answer === choice
                  return (
                    <button
                      key={choice}
                      type="button"
                      aria-pressed={chosen}
                      onClick={() => handleSelectGuess(choice)}
                      className={`nc-focus-ring-dark min-h-[52px] rounded-2xl border px-4 py-3 font-mono text-sm uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                        isRightChoice
                          ? 'border-lime bg-lime text-forest-night'
                          : chosen
                            ? 'border-turmeric bg-turmeric/20 text-clinical-white'
                            : 'border-clinical-white/18 bg-forest-night/80 text-clinical-white hover:border-lime/55'
                      }`}
                    >
                      {choice}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right: Revealed Explanation & Misconception Origin */}
          <div className="lg:col-span-6 rounded-2xl border border-clinical-white/12 bg-forest-night/75 p-5 sm:p-6 flex flex-col justify-between">
            {isRevealed ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-lime" />
                  ) : (
                    <XCircle className="h-5 w-5 text-turmeric" />
                  )}
                  <span className="font-mono text-xs uppercase tracking-wider text-lime">
                    {isCorrect ? 'Spot on — ' : 'Closer look — '} This is a{' '}
                    {item.answer}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-clinical-white/88">
                  {item.explanation}
                </p>

                <div className="rounded-xl border border-clinical-white/10 bg-dark-surface/75 p-3.5 space-y-1">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-turmeric">
                    Why this misconception exists
                  </span>
                  <p className="text-xs leading-relaxed text-clinical-white/74">
                    {item.whyMisconceptionExists}
                  </p>
                </div>

                <p className="font-mono text-[11px] text-clinical-white/55">
                  Reference: {item.reference}
                </p>
              </div>
            ) : (
              <div className="flex h-full flex-col items-start justify-center py-6 text-left space-y-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-lime/85">
                  Select Myth or Fact
                </span>
                <p className="text-sm leading-relaxed text-clinical-white/70">
                  Choose Myth or Fact on the left to reveal the evidence-based explanation, why the idea became popular, and the source reference.
                </p>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-clinical-white/10 pt-4">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (prev) =>
                      (prev - 1 + MYTH_VS_FACT_ITEMS.length) %
                      MYTH_VS_FACT_ITEMS.length,
                  )
                }
                className="nc-focus-ring-dark min-h-[40px] rounded-full border border-clinical-white/16 px-4 py-1.5 font-mono text-xs text-clinical-white/80 hover:border-lime/55 hover:text-lime cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (prev) => (prev + 1) % MYTH_VS_FACT_ITEMS.length,
                  )
                }
                className="nc-focus-ring-dark min-h-[40px] rounded-full bg-leaf px-4 py-1.5 font-mono text-xs font-medium text-clinical-white hover:bg-lime hover:text-forest-night transition-colors cursor-pointer"
              >
                Next Statement
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
