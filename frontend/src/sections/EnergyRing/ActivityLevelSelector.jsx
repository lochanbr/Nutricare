import { ACTIVITY_LEVEL_OPTIONS } from '../../data/energyCalculatorData'

export function ActivityLevelSelector({ value, onChange }) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="font-mono text-[11px] uppercase tracking-[0.1em] text-clinical-white/65">
        Activity Level
      </legend>

      <div role="radiogroup" aria-label="Activity Level" className="grid grid-cols-1 gap-2">
        {ACTIVITY_LEVEL_OPTIONS.map((option) => {
          const isSelected = value === option.id
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(option.id)}
              className={`nc-focus-ring-dark flex min-h-[48px] w-full items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-200 cursor-pointer ${
                isSelected
                  ? 'border-lime/70 bg-leaf/35 text-clinical-white'
                  : 'border-clinical-white/12 bg-dark-surface/75 text-clinical-white/85 hover:border-clinical-white/28 hover:bg-dark-surface'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className={`mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isSelected
                      ? 'border-lime bg-lime'
                      : 'border-clinical-white/30 bg-transparent'
                  }`}
                >
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-forest-night" />
                  )}
                </span>
                <div>
                  <span className="block text-sm font-semibold leading-snug">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-clinical-white/62">
                    {option.description}
                  </span>
                </div>
              </div>

              <span
                className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] ${
                  isSelected
                    ? 'bg-lime/20 text-lime'
                    : 'bg-clinical-white/8 text-clinical-white/55'
                }`}
              >
                {option.multiplier}
              </span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
