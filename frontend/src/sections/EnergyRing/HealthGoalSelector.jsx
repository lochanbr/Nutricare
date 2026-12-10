import { ENERGY_GOAL_OPTIONS } from '../../data/energyCalculatorData'

export function HealthGoalSelector({
  value,
  onChange,
  isUnderweight = false,
  isUnderAge = false,
}) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="font-mono text-[11px] uppercase tracking-[0.1em] text-clinical-white/65">
        Health Goal
      </legend>

      <div role="radiogroup" aria-label="Health Goal" className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {ENERGY_GOAL_OPTIONS.map((option) => {
          const isSelected = value === option.id
          const isCautionGoal =
            option.id === 'lose' && (isUnderweight || isUnderAge)

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(option.id)}
              className={`nc-focus-ring-dark flex min-h-[48px] flex-col justify-between rounded-xl border p-3.5 text-left transition-colors duration-200 cursor-pointer ${
                isSelected
                  ? isCautionGoal
                    ? 'border-turmeric/80 bg-turmeric/15 text-clinical-white'
                    : 'border-lime/75 bg-leaf/40 text-clinical-white'
                  : 'border-clinical-white/12 bg-dark-surface/75 text-clinical-white/85 hover:border-clinical-white/28 hover:bg-dark-surface'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{option.label}</span>
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 shrink-0 rounded-full transition-colors ${
                      isSelected
                        ? isCautionGoal
                          ? 'bg-turmeric'
                          : 'bg-lime'
                        : 'border border-clinical-white/30'
                    }`}
                  />
                </div>
                <span
                  className={`mt-1.5 inline-block rounded-full px-2 py-0.5 font-mono text-[10px] ${
                    isSelected
                      ? isCautionGoal
                        ? 'bg-turmeric/20 text-turmeric'
                        : 'bg-lime/20 text-lime'
                      : 'bg-clinical-white/8 text-clinical-white/60'
                  }`}
                >
                  {option.badge}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-clinical-white/65">
                {option.description}
              </p>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
