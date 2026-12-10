import { RotateCcw } from 'lucide-react'
import { FORMULA_REFERENCE_OPTIONS } from '../../data/energyCalculatorData'
import {
  cmToFeetInches,
  feetInchesToCm,
  kgToLbs,
  lbsToKg,
  roundTo,
} from '../../utils/unitConversions'
import { ActivityLevelSelector } from './ActivityLevelSelector'
import { HealthGoalSelector } from './HealthGoalSelector'

export function PersonalCalibration({
  inputs,
  validation,
  rememberOnDevice,
  onToggleRemember,
  onChangeField,
  onUpdateFields,
  onReset,
}) {
  const { errors, isUnderAge, isUnderweight } = validation

  const handleHeightUnitSwitch = (nextUnit) => {
    if (nextUnit === inputs.heightUnit) return
    if (nextUnit === 'ft_in') {
      const currentCm = Number(inputs.heightCm)
      if (Number.isFinite(currentCm) && currentCm > 0) {
        const converted = cmToFeetInches(currentCm)
        onUpdateFields({
          heightUnit: 'ft_in',
          heightFeet: String(converted.feet),
          heightInches: String(converted.inches),
        })
      } else {
        onUpdateFields({ heightUnit: 'ft_in' })
      }
    } else {
      const ft = Number(inputs.heightFeet)
      const inch = Number(inputs.heightInches || 0)
      if (Number.isFinite(ft) && ft > 0) {
        const cm = roundTo(feetInchesToCm(ft, inch), 0)
        onUpdateFields({
          heightUnit: 'cm',
          heightCm: String(cm),
        })
      } else {
        onUpdateFields({ heightUnit: 'cm' })
      }
    }
  }

  const handleWeightUnitSwitch = (nextUnit) => {
    if (nextUnit === inputs.weightUnit) return
    if (nextUnit === 'lbs') {
      const currentKg = Number(inputs.weightKg)
      if (Number.isFinite(currentKg) && currentKg > 0) {
        onUpdateFields({
          weightUnit: 'lbs',
          weightLbs: String(roundTo(kgToLbs(currentKg), 1)),
        })
      } else {
        onUpdateFields({ weightUnit: 'lbs' })
      }
    } else {
      const currentLbs = Number(inputs.weightLbs)
      if (Number.isFinite(currentLbs) && currentLbs > 0) {
        onUpdateFields({
          weightUnit: 'kg',
          weightKg: String(roundTo(lbsToKg(currentLbs), 1)),
        })
      } else {
        onUpdateFields({ weightUnit: 'kg' })
      }
    }
  }

  const inputBaseClass =
    'nc-focus-ring-dark min-h-[46px] w-full rounded-xl border bg-dark-surface px-3.5 py-2.5 font-mono text-sm text-clinical-white placeholder:text-clinical-white/35 transition-colors'

  return (
    <div className="space-y-6 rounded-3xl border border-clinical-white/12 bg-dark-surface/60 p-5 sm:p-7">
      {/* Header + Reset */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            Personal Calibration
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-clinical-white sm:text-3xl">
            Let&apos;s understand your daily energy.
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-clinical-white/72">
            Share a few basic details to estimate how much energy your body needs throughout the day.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/16 bg-dark-surface px-3.5 py-2 font-mono text-xs text-clinical-white/80 hover:border-lime/50 hover:text-lime transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Age & Formula Reference */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
        {/* A. Age */}
        <div className="sm:col-span-4">
          <label
            htmlFor="nc-age"
            className="block font-mono text-[11px] uppercase tracking-[0.1em] text-clinical-white/65"
          >
            Age (years)
          </label>
          <div className="relative mt-2">
            <input
              id="nc-age"
              type="number"
              inputMode="numeric"
              min="1"
              max="120"
              placeholder="e.g. 28"
              value={inputs.age}
              onChange={(e) => onChangeField('age', e.target.value)}
              aria-invalid={Boolean(errors.age || isUnderAge)}
              className={`${inputBaseClass} pr-14 ${
                errors.age || isUnderAge
                  ? 'border-chilli/80'
                  : 'border-clinical-white/15 focus:border-lime/70'
              }`}
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
              yrs
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-clinical-white/55">
            Adult calculator (18+ years)
          </p>
          {errors.age && (
            <p role="alert" className="mt-1 text-xs text-chilli">
              {errors.age}
            </p>
          )}
        </div>

        {/* B. Formula Reference */}
        <div className="sm:col-span-8">
          <fieldset>
            <legend className="font-mono text-[11px] uppercase tracking-[0.1em] text-clinical-white/65">
              Formula Reference
            </legend>
            <div
              role="radiogroup"
              aria-label="Formula Reference"
              className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3"
            >
              {FORMULA_REFERENCE_OPTIONS.map((option) => {
                const isSelected = inputs.formulaRef === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onChangeField('formulaRef', option.id)}
                    className={`nc-focus-ring-dark flex min-h-[46px] flex-col justify-center rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-lime/75 bg-leaf/40 text-clinical-white'
                        : 'border-clinical-white/14 bg-dark-surface text-clinical-white/80 hover:border-clinical-white/30'
                    }`}
                  >
                    <span className="text-xs font-semibold">{option.label}</span>
                    <span className="mt-0.5 font-mono text-[10px] text-clinical-white/55">
                      {option.shortNote}
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-clinical-white/55">
              These are standard metabolic equation references used to estimate resting energy, not statements about gender identity.
            </p>
          </fieldset>
        </div>
      </div>

      {/* Height & Weight with unit switches */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* C. Height */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={inputs.heightUnit === 'cm' ? 'nc-height-cm' : 'nc-height-ft'}
              className="font-mono text-[11px] uppercase tracking-[0.1em] text-clinical-white/65"
            >
              Height
            </label>
            <div
              role="group"
              aria-label="Height unit"
              className="inline-flex rounded-full border border-clinical-white/15 bg-night/70 p-0.5"
            >
              <button
                type="button"
                aria-pressed={inputs.heightUnit === 'cm'}
                onClick={() => handleHeightUnitSwitch('cm')}
                className={`nc-focus-ring-dark min-h-[32px] rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  inputs.heightUnit === 'cm'
                    ? 'bg-lime text-forest-night font-medium'
                    : 'text-clinical-white/70 hover:text-clinical-white'
                }`}
              >
                cm
              </button>
              <button
                type="button"
                aria-pressed={inputs.heightUnit === 'ft_in'}
                onClick={() => handleHeightUnitSwitch('ft_in')}
                className={`nc-focus-ring-dark min-h-[32px] rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  inputs.heightUnit === 'ft_in'
                    ? 'bg-lime text-forest-night font-medium'
                    : 'text-clinical-white/70 hover:text-clinical-white'
                }`}
              >
                ft / in
              </button>
            </div>
          </div>

          {inputs.heightUnit === 'cm' ? (
            <div className="relative mt-2">
              <input
                id="nc-height-cm"
                type="number"
                inputMode="decimal"
                min="100"
                max="250"
                step="0.5"
                placeholder="e.g. 170"
                value={inputs.heightCm}
                onChange={(e) => onChangeField('heightCm', e.target.value)}
                aria-invalid={Boolean(errors.height)}
                className={`${inputBaseClass} pr-12 ${
                  errors.height
                    ? 'border-chilli/80'
                    : 'border-clinical-white/15 focus:border-lime/70'
                }`}
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
                cm
              </span>
            </div>
          ) : (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="relative">
                <input
                  id="nc-height-ft"
                  type="number"
                  inputMode="numeric"
                  min="3"
                  max="8"
                  placeholder="5"
                  aria-label="Height feet"
                  value={inputs.heightFeet}
                  onChange={(e) => onChangeField('heightFeet', e.target.value)}
                  aria-invalid={Boolean(errors.height)}
                  className={`${inputBaseClass} pr-10 ${
                    errors.height
                      ? 'border-chilli/80'
                      : 'border-clinical-white/15 focus:border-lime/70'
                  }`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
                  ft
                </span>
              </div>
              <div className="relative">
                <input
                  id="nc-height-in"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="11.9"
                  step="0.5"
                  placeholder="7"
                  aria-label="Height inches"
                  value={inputs.heightInches}
                  onChange={(e) => onChangeField('heightInches', e.target.value)}
                  aria-invalid={Boolean(errors.height)}
                  className={`${inputBaseClass} pr-10 ${
                    errors.height
                      ? 'border-chilli/80'
                      : 'border-clinical-white/15 focus:border-lime/70'
                  }`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
                  in
                </span>
              </div>
            </div>
          )}

          {errors.height && (
            <p role="alert" className="mt-1.5 text-xs text-chilli">
              {errors.height}
            </p>
          )}
        </div>

        {/* D. Weight */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={inputs.weightUnit === 'kg' ? 'nc-weight-kg' : 'nc-weight-lbs'}
              className="font-mono text-[11px] uppercase tracking-[0.1em] text-clinical-white/65"
            >
              Weight
            </label>
            <div
              role="group"
              aria-label="Weight unit"
              className="inline-flex rounded-full border border-clinical-white/15 bg-night/70 p-0.5"
            >
              <button
                type="button"
                aria-pressed={inputs.weightUnit === 'kg'}
                onClick={() => handleWeightUnitSwitch('kg')}
                className={`nc-focus-ring-dark min-h-[32px] rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  inputs.weightUnit === 'kg'
                    ? 'bg-lime text-forest-night font-medium'
                    : 'text-clinical-white/70 hover:text-clinical-white'
                }`}
              >
                kg
              </button>
              <button
                type="button"
                aria-pressed={inputs.weightUnit === 'lbs'}
                onClick={() => handleWeightUnitSwitch('lbs')}
                className={`nc-focus-ring-dark min-h-[32px] rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  inputs.weightUnit === 'lbs'
                    ? 'bg-lime text-forest-night font-medium'
                    : 'text-clinical-white/70 hover:text-clinical-white'
                }`}
              >
                lbs
              </button>
            </div>
          </div>

          {inputs.weightUnit === 'kg' ? (
            <div className="relative mt-2">
              <input
                id="nc-weight-kg"
                type="number"
                inputMode="decimal"
                min="25"
                max="300"
                step="0.5"
                placeholder="e.g. 65"
                value={inputs.weightKg}
                onChange={(e) => onChangeField('weightKg', e.target.value)}
                aria-invalid={Boolean(errors.weight)}
                className={`${inputBaseClass} pr-12 ${
                  errors.weight
                    ? 'border-chilli/80'
                    : 'border-clinical-white/15 focus:border-lime/70'
                }`}
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
                kg
              </span>
            </div>
          ) : (
            <div className="relative mt-2">
              <input
                id="nc-weight-lbs"
                type="number"
                inputMode="decimal"
                min="55"
                max="661"
                step="0.5"
                placeholder="e.g. 143"
                value={inputs.weightLbs}
                onChange={(e) => onChangeField('weightLbs', e.target.value)}
                aria-invalid={Boolean(errors.weight)}
                className={`${inputBaseClass} pr-12 ${
                  errors.weight
                    ? 'border-chilli/80'
                    : 'border-clinical-white/15 focus:border-lime/70'
                }`}
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
                lbs
              </span>
            </div>
          )}

          {errors.weight && (
            <p role="alert" className="mt-1.5 text-xs text-chilli">
              {errors.weight}
            </p>
          )}
        </div>
      </div>

      {/* E. Activity Level */}
      <ActivityLevelSelector
        value={inputs.activityLevel}
        onChange={(val) => onChangeField('activityLevel', val)}
      />

      {/* F. Health Goal */}
      <HealthGoalSelector
        value={inputs.goal}
        onChange={(val) => onChangeField('goal', val)}
        isUnderweight={isUnderweight}
        isUnderAge={isUnderAge}
      />

      {/* Opt-in local persistence */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-clinical-white/10 pt-4">
        <label className="inline-flex min-h-[44px] items-center gap-2.5 text-xs text-clinical-white/80 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberOnDevice}
            onChange={(e) => onToggleRemember(e.target.checked)}
            className="h-4 w-4 rounded border-clinical-white/30 bg-dark-surface accent-lime cursor-pointer"
          />
          <span>Remember my numbers on this device</span>
        </label>
        <span className="font-mono text-[11px] text-clinical-white/50">
          {rememberOnDevice ? 'Saved locally only' : 'Not saved by default'}
        </span>
      </div>
    </div>
  )
}
