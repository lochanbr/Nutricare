import { useTranslation } from 'react-i18next'
import { BODY_AREAS } from '../../data/bodySignalsData'
import { translateBodyAreaName } from '../../i18n/contentTranslator'

/**
 * Accessible list-based alternative to the interactive body silhouette.
 * Always keyboard-navigable and thumb-friendly on narrow mobile screens.
 */
export function BodyAreaSelectorList({
  selectedAreaId,
  highlightedAreaIds = [],
  mode,
  onSelectArea,
}) {
  const { t } = useTranslation(['health', 'common'])
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-clinical-white/65">
          {mode === 'area'
            ? 'Body Areas (List Alternative)'
            : 'Supported Body Areas'}
        </span>
        <span className="font-mono text-[10px] text-clinical-white/50">
          {BODY_AREAS.length} areas
        </span>
      </div>

      <div
        role="listbox"
        aria-label="Select a body area"
        className="flex flex-wrap gap-2"
      >
        {BODY_AREAS.map((area) => {
          const isSelected = mode === 'area' && area.id === selectedAreaId
          const isSupported =
            mode === 'nutrient' && highlightedAreaIds.includes(area.id)
          const isActive = isSelected || isSupported

          return (
            <button
              key={area.id}
              type="button"
              role="option"
              aria-selected={isActive}
              onClick={() => onSelectArea(area.id)}
              className={`nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'border-lime bg-leaf/50 text-clinical-white'
                  : 'border-clinical-white/14 bg-dark-surface/75 text-clinical-white/78 hover:border-lime/45 hover:text-clinical-white'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  isActive ? 'bg-lime' : 'bg-clinical-white/35'
                }`}
              />
              <span>{translateBodyAreaName(area.id, area.name, t)}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
