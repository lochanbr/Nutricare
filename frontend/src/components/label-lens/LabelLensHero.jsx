import { motion } from 'framer-motion'
import { ArrowDownRight, Edit3, ScanSearch } from 'lucide-react'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'
import { Button } from '../common/Button'

export function LabelLensHero({ onExploreSample, onEnterManually }) {
  const prefersReduced = useReducedMotionPreference()

  return (
    <section className="relative overflow-hidden border-b border-clinical-white/10 bg-forest-night pt-8 pb-14 text-clinical-white sm:pt-12 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Editorial Copy & CTAs */}
          <div className="lg:col-span-6">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
              LABEL LENS · NUTRITION INTELLIGENCE
            </p>
            <h1 className="mt-4 font-display text-[2.45rem] leading-[1.08] font-semibold tracking-[-0.025em] text-clinical-white sm:text-[3.3rem] lg:text-[3.75rem]">
              Look beyond the{' '}
              <span className="italic font-medium text-lime">label.</span>
            </h1>
            <p className="mt-5 max-w-xl font-sans text-base leading-relaxed text-clinical-white/78 sm:text-lg">
              Understand what&apos;s inside your food. Discover the nutrients, ingredients and information behind every package.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Button
                variant="primaryDark"
                size="lg"
                className="w-full sm:w-auto"
                onClick={onExploreSample}
              >
                <ScanSearch className="h-4 w-4" />
                <span>Explore a Food Label</span>
                <ArrowDownRight className="h-4 w-4" />
              </Button>

              <button
                type="button"
                onClick={onEnterManually}
                className="nc-focus-ring-dark inline-flex min-h-[52px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-clinical-white/22 bg-dark-surface/80 px-6 py-3.5 text-base font-semibold text-clinical-white transition-colors hover:border-lime/55 hover:text-lime cursor-pointer"
              >
                <Edit3 className="h-4 w-4" />
                <span>Enter Nutrition Manually</span>
              </button>
            </div>

            <p className="mt-5 font-mono text-xs tracking-[0.04em] text-clinical-white/55">
              Educational label breakdown · No external image upload · No sign-up
            </p>
          </div>

          {/* Right: Editorial Nutrition Label Card with Scanning-Lens Animation */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-[430px] rounded-3xl border border-clinical-white/15 bg-dark-surface/90 p-5 sm:p-6">
              {/* Lens corner reticles */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-1.5 -left-1.5 h-6 w-6 rounded-tl-xl border-t-2 border-l-2 border-lime"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-1.5 -right-1.5 h-6 w-6 rounded-tr-xl border-t-2 border-r-2 border-lime"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-6 w-6 rounded-bl-xl border-b-2 border-l-2 border-lime"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-6 w-6 rounded-br-xl border-b-2 border-r-2 border-lime"
              />

              {/* Subtle scanning beam */}
              {!prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  initial={{ top: '10%', opacity: 0.2 }}
                  animate={{ top: ['10%', '84%', '10%'], opacity: [0.3, 0.85, 0.3] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: ORGANIC_EASE }}
                  className="pointer-events-none absolute inset-x-4 h-[2px] bg-gradient-to-r from-transparent via-lime to-transparent"
                />
              )}

              {/* Mock editorial nutrition panel */}
              <div className="rounded-2xl border border-forest-night/15 bg-paper p-4 text-forest-night sm:p-5">
                <div className="flex items-baseline justify-between border-b-2 border-forest-night pb-2">
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-leaf">
                      Illustrative Package
                    </span>
                    <span className="font-display text-lg font-semibold">
                      Nutrition Facts
                    </span>
                  </div>
                  <span className="font-mono text-xs text-forest-night/70">
                    Serving: 45 g
                  </span>
                </div>

                <div className="mt-3 space-y-2 font-mono text-xs">
                  <div className="flex justify-between border-b border-forest-night/12 pb-1.5 font-semibold">
                    <span>Energy</span>
                    <span>195 kcal</span>
                  </div>
                  <div className="flex justify-between border-b border-forest-night/10 pb-1">
                    <span>Protein</span>
                    <span className="rounded bg-lime/45 px-1.5 font-medium">8.5 g</span>
                  </div>
                  <div className="flex justify-between border-b border-forest-night/10 pb-1">
                    <span>Carbohydrates</span>
                    <span>24 g</span>
                  </div>
                  <div className="flex justify-between border-b border-forest-night/10 pb-1 pl-3 text-forest-night/75">
                    <span>of which Added Sugars</span>
                    <span>4 g</span>
                  </div>
                  <div className="flex justify-between border-b border-forest-night/10 pb-1">
                    <span>Dietary Fibre</span>
                    <span className="rounded bg-mint px-1.5 font-medium text-leaf">4.5 g</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sodium</span>
                    <span>115 mg</span>
                  </div>
                </div>

                <div className="mt-3 border-t border-forest-night/15 pt-2.5">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-leaf">
                    Ingredients Preview
                  </span>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-forest-night/75">
                    Rolled oats, Roasted almonds, Date syrup, Millet puffs (ragi, jowar), Pea protein isolate…
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
