import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  ChevronDown,
  Info,
  Stethoscope,
  Utensils,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NUTRIENTS } from '../../data/bodySignalsData'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { translateBodyAreaName } from '../../i18n/contentTranslator'
import { getBodyAreaFoodSources } from '../../utils/bodySignalsFilters'
import { ORGANIC_EASE } from '../animations/motionTokens'

export function NutrientExplorationPanel({
  bodyArea,
  activeFilters,
  onClearFilters,
  onSelectNutrient,
}) {
  const { t } = useTranslation(['health', 'common'])
  const prefersReduced = useReducedMotionPreference()
  const [signsExpanded, setSignsExpanded] = useState(true)
  const [helpExpanded, setHelpExpanded] = useState(true)

  if (!bodyArea) return null

  const nutrientsList = bodyArea.nutrientIds
    .map((id) => NUTRIENTS[id])
    .filter(Boolean)

  const filteredFoods = getBodyAreaFoodSources(bodyArea, activeFilters)

  return (
    <motion.div
      key={bodyArea.id}
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: ORGANIC_EASE }}
      className="space-y-5 rounded-3xl border border-clinical-white/14 bg-dark-surface/80 p-5 sm:p-7"
    >
      {/* Selected Body Area Heading */}
      <div className="border-b border-clinical-white/10 pb-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
          {bodyArea.regionLabel}
        </span>
        <h2 className="mt-1.5 font-display text-2xl font-medium tracking-tight text-clinical-white sm:text-3xl">
          {translateBodyAreaName(bodyArea.id, bodyArea.name, t)}
        </h2>
      </div>

      {/* A. BODY FUNCTION */}
      <section aria-labelledby="bs-function-heading" className="space-y-1.5">
        <h3
          id="bs-function-heading"
          className="font-mono text-[11px] uppercase tracking-[0.12em] text-lime"
        >
          A. {t('health:bodySignals.sections.function')}
        </h3>
        <p className="text-sm leading-relaxed text-clinical-white/82">
          {bodyArea.bodyFunction}
        </p>
      </section>

      {/* B. IMPORTANT NUTRIENTS */}
      <section aria-labelledby="bs-nutrients-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3
            id="bs-nutrients-heading"
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-lime"
          >
            B. {t('health:bodySignals.sections.nutrients')}
          </h3>
          <span className="font-mono text-[11px] text-clinical-white/55">
            Tap any nutrient for details
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {nutrientsList.map((nutrient) => (
            <button
              key={nutrient.id}
              type="button"
              onClick={() => onSelectNutrient(nutrient.id)}
              className="nc-focus-ring-dark group flex min-h-[54px] items-center justify-between gap-3 rounded-2xl border border-clinical-white/14 bg-forest-night/75 px-4 py-3 text-left transition-colors hover:border-lime/70 hover:bg-leaf/35 cursor-pointer"
            >
              <div>
                <span className="block text-sm font-semibold text-clinical-white group-hover:text-lime transition-colors">
                  {nutrient.name}
                </span>
                <span className="mt-0.5 block text-xs text-clinical-white/62">
                  {nutrient.shortRole}
                </span>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-lime/75 group-hover:text-lime" />
            </button>
          ))}
        </div>
      </section>

      {/* C. FOOD SOURCES */}
      <section aria-labelledby="bs-foods-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3
            id="bs-foods-heading"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-lime"
          >
            <Utensils className="h-3.5 w-3.5" />
            <span>C. Everyday Food Sources</span>
          </h3>
          <span className="font-mono text-[11px] text-clinical-white/55">
            {filteredFoods.length} shown
          </span>
        </div>

        {filteredFoods.length > 0 ? (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {filteredFoods.map((food) => (
              <div
                key={food.name}
                className="rounded-2xl border border-clinical-white/10 bg-forest-night/55 p-3.5 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-medium text-clinical-white">
                    {food.name}
                  </span>
                  <span className="shrink-0 rounded-full bg-lime/15 px-2 py-0.5 font-mono text-[10px] text-lime">
                    {food.nutrientName}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-clinical-white/65">
                  {food.note}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/55 p-4 text-xs text-clinical-white/75 space-y-2">
            <p>
              No foods in this section match all selected filters simultaneously.
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="nc-focus-ring-dark inline-flex min-h-[36px] items-center rounded-full border border-lime/50 px-3 py-1 font-mono text-[11px] text-lime hover:bg-lime/15 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {/* D. POSSIBLE SIGNS (Collapsible on mobile, clear non-diagnostic framing) */}
      <section className="rounded-2xl border border-clinical-white/12 bg-forest-night/60">
        <button
          type="button"
          aria-expanded={signsExpanded}
          onClick={() => setSignsExpanded((prev) => !prev)}
          className="nc-focus-ring-dark flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-turmeric">
            <Info className="h-3.5 w-3.5" />
            <span>D. Possible Signs (Nonspecific)</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-clinical-white/65 transition-transform duration-200 ${
              signsExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        {signsExpanded && (
          <div className="space-y-2 border-t border-clinical-white/10 px-4 py-3.5 text-xs leading-relaxed text-clinical-white/78">
            {bodyArea.possibleSigns.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        )}
      </section>

      {/* E. WHEN TO SEEK HELP */}
      <section className="rounded-2xl border border-lime/25 bg-leaf/20">
        <button
          type="button"
          aria-expanded={helpExpanded}
          onClick={() => setHelpExpanded((prev) => !prev)}
          className="nc-focus-ring-dark flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-lime">
            <Stethoscope className="h-3.5 w-3.5" />
            <span>E. When to Seek Help</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-clinical-white/65 transition-transform duration-200 ${
              helpExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        {helpExpanded && (
          <div className="space-y-2 border-t border-clinical-white/10 px-4 py-3.5 text-xs leading-relaxed text-clinical-white/82">
            <p>{bodyArea.whenToSeekHelp}</p>
            <p className="font-mono text-[11px] text-clinical-white/60">
              Selecting a body area provides general nutrition education only and never establishes a deficiency.
            </p>
          </div>
        )}
      </section>
    </motion.div>
  )
}
