import { Filter, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DIETARY_FILTERS } from '../../data/bodySignalsData'

const FILTER_I18N_KEY = {
  vegetarian: 'vegetarian',
  vegan: 'vegan',
  budget: 'budget',
  indian: 'indian',
  accessible: 'accessible',
}

export function DietaryFilterBar({ activeFilters, onToggleFilter, onClearFilters }) {
  const { t } = useTranslation(['health', 'common'])
  return (
    <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/65 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-lime">
          <Filter className="h-3.5 w-3.5" />
          <span>Filter Food Sources</span>
        </span>

        {activeFilters.length > 0 && (
          <button
            type="button"
            onClick={onClearFilters}
            className="nc-focus-ring-dark inline-flex min-h-[34px] items-center gap-1 rounded-full border border-clinical-white/18 px-3 py-1 font-mono text-[11px] text-clinical-white/80 hover:border-lime/50 hover:text-lime cursor-pointer"
          >
            <X className="h-3 w-3" />
            <span>Clear ({activeFilters.length})</span>
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Dietary and food availability filters"
        className="flex flex-wrap gap-2"
      >
        {DIETARY_FILTERS.map((filter) => {
          const isSelected = activeFilters.includes(filter.id)
          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggleFilter(filter.id)}
              className={`nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                isSelected
                  ? 'border-lime bg-lime text-forest-night font-semibold'
                  : 'border-clinical-white/14 bg-forest-night/70 text-clinical-white/82 hover:border-lime/45'
              }`}
            >
              <span>
                {t(`health:bodySignals.filters.${FILTER_I18N_KEY[filter.id] || filter.id}`, {
                  defaultValue: filter.label,
                })}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
