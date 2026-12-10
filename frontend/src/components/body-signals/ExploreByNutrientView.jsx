import { motion } from 'framer-motion'
import { ShieldAlert, Sparkles, Utensils } from 'lucide-react'
import { NUTRIENTS } from '../../data/bodySignalsData'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { filterFoodSources } from '../../utils/bodySignalsFilters'
import { ORGANIC_EASE } from '../animations/motionTokens'

export function ExploreByNutrientView({
  selectedNutrientId,
  activeFilters,
  onSelectNutrient,
  onClearFilters,
  onJumpToBodyArea,
}) {
  const prefersReduced = useReducedMotionPreference()
  const nutrientList = Object.values(NUTRIENTS)
  const activeNutrient = NUTRIENTS[selectedNutrientId] || nutrientList[0]
  const filteredSources = filterFoodSources(
    activeNutrient.foodSources,
    activeFilters,
  )

  return (
    <div className="space-y-5">
      {/* Nutrient Selector Grid */}
      <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface/75 p-4 sm:p-5 space-y-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-lime">
          Choose a Nutrient to Explore
        </span>
        <div
          role="listbox"
          aria-label="Select nutrient"
          className="flex flex-wrap gap-2"
        >
          {nutrientList.map((nutrient) => {
            const isSelected = nutrient.id === activeNutrient.id
            return (
              <button
                key={nutrient.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onSelectNutrient(nutrient.id)}
                className={`nc-focus-ring-dark min-h-[44px] rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-lime bg-lime text-forest-night font-semibold'
                    : 'border-clinical-white/14 bg-forest-night/75 text-clinical-white/82 hover:border-lime/50'
                }`}
              >
                {nutrient.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected Nutrient Educational Card */}
      <motion.div
        key={activeNutrient.id}
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: ORGANIC_EASE }}
        className="space-y-5 rounded-3xl border border-clinical-white/14 bg-dark-surface/80 p-5 sm:p-7"
      >
        <div className="border-b border-clinical-white/10 pb-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            {activeNutrient.shortRole}
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-medium text-clinical-white sm:text-3xl">
            {activeNutrient.name}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-clinical-white/82">
            {activeNutrient.mainFunction}
          </p>
        </div>

        {/* Supported Body Systems */}
        <div className="space-y-2">
          <h3 className="font-mono text-[11px] uppercase tracking-wider text-lime">
            Body Areas Supported (Highlighted on Map)
          </h3>
          <div className="flex flex-wrap gap-2">
            {activeNutrient.bodySystems.map((sys) => (
              <button
                key={sys.id}
                type="button"
                onClick={() => onJumpToBodyArea(sys.id)}
                className="nc-focus-ring-dark inline-flex min-h-[40px] items-center rounded-full border border-lime/40 bg-leaf/30 px-3.5 py-1.5 text-xs font-medium text-clinical-white hover:bg-leaf/55 cursor-pointer"
              >
                {sys.label} →
              </button>
            ))}
          </div>
        </div>

        {/* Filtered Food Sources */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-lime">
              <Utensils className="h-3.5 w-3.5" />
              <span>Food Sources</span>
            </h3>
            <span className="font-mono text-[11px] text-clinical-white/55">
              {filteredSources.length} shown
            </span>
          </div>

          {filteredSources.length > 0 ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filteredSources.map((food) => (
                <div
                  key={food.name}
                  className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5"
                >
                  <span className="block text-sm font-medium text-clinical-white">
                    {food.name}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-clinical-white/68">
                    {food.note}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/60 p-4 text-xs text-clinical-white/75 space-y-2">
              <p>
                No food sources for {activeNutrient.name} match all active filters.
              </p>
              <button
                type="button"
                onClick={onClearFilters}
                className="nc-focus-ring-dark inline-flex min-h-[36px] items-center rounded-full border border-lime/50 px-3 py-1 font-mono text-[11px] text-lime cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>

        {/* Combinations & Inadequate Intake Context */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-clinical-white/12 bg-leaf/20 p-4 space-y-2">
            <h3 className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-lime">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Everyday Meal Pairings</span>
            </h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-clinical-white/82">
              {activeNutrient.foodCombinations.map((combo) => (
                <li key={combo}>• {combo}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/60 p-4 space-y-2">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-turmeric">
              Inadequate Intake Context
            </h3>
            <p className="text-xs leading-relaxed text-clinical-white/78">
              {activeNutrient.inadequateIntakeInfo}
            </p>
          </div>
        </div>

        {/* Safety Note */}
        <div className="rounded-2xl border border-turmeric/40 bg-turmeric/10 p-4 text-xs leading-relaxed text-clinical-white/85">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-turmeric" />
            <div>
              <span className="block font-mono text-[11px] uppercase tracking-wider text-turmeric">
                Safety &amp; Educational Note
              </span>
              <p className="mt-1">{activeNutrient.safetyNotes}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
