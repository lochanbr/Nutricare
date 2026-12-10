import { ShieldAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { FORMULA_REFERENCE_OPTIONS } from '../../data/energyCalculatorData'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import {
  cmToFeetInches,
  feetInchesToCm,
  kgToLbs,
  lbsToKg,
  roundTo,
} from '../../utils/unitConversions'
import { CountrySelector } from '../common/CountrySelector'

export function AboutYouStep({
  inputs,
  validation,
  showValidationErrors,
  rememberOnDevice,
  onToggleRemember,
  onChangeField,
  onUpdateFields,
}) {
  const { t } = useTranslation(['journey', 'common'])
  const { countryContext, measurementPreferences } = useGlobalUser()
  const { errors, isUnderAge, normalized } = validation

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

  const shouldShowCountryError = showValidationErrors && !inputs.countryCode
  const shouldShowAgeError =
    Boolean(errors.age) && (showValidationErrors || inputs.age !== '')
  const shouldShowHeightError =
    Boolean(errors.height) &&
    (showValidationErrors ||
      (inputs.heightUnit === 'cm'
        ? inputs.heightCm !== ''
        : inputs.heightFeet !== ''))
  const shouldShowWeightError =
    Boolean(errors.weight) &&
    (showValidationErrors ||
      (inputs.weightUnit === 'kg'
        ? inputs.weightKg !== ''
        : inputs.weightLbs !== ''))

  const inputBaseClass =
    'nc-focus-ring-dark min-h-[50px] w-full rounded-2xl border bg-dark-surface px-4 py-3 font-mono text-base text-clinical-white placeholder:text-clinical-white/35 transition-colors'

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left: Inputs */}
      <div className="lg:col-span-7 space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-lime">
            {t('journey:steps.aboutYou')}
          </p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-clinical-white sm:text-4xl">
            {t('journey:aboutYou.heading')}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-clinical-white/75">
            {t('journey:aboutYou.body')}
          </p>
        </div>

        {/* Name & Age */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <label
              htmlFor="journey-name"
              className="block font-mono text-xs uppercase tracking-[0.1em] text-clinical-white/70"
            >
              {t('journey:aboutYou.nameLabel')}
            </label>
            <input
              id="journey-name"
              type="text"
              placeholder={t('journey:aboutYou.namePlaceholder')}
              value={inputs.name || ''}
              onChange={(e) => onChangeField('name', e.target.value)}
              className={`${inputBaseClass} font-sans mt-2 border-clinical-white/15 focus:border-lime/75`}
            />
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="journey-age"
              className="block font-mono text-xs uppercase tracking-[0.1em] text-clinical-white/70"
            >
              {t('journey:aboutYou.ageLabel')} <span className="text-lime">*</span>
            </label>
            <div className="relative mt-2">
              <input
                id="journey-age"
                type="number"
                inputMode="numeric"
                min="1"
                max="120"
                placeholder={t('journey:aboutYou.agePlaceholder')}
                value={inputs.age}
                onChange={(e) => onChangeField('age', e.target.value)}
                aria-invalid={Boolean(shouldShowAgeError || isUnderAge)}
                className={`${inputBaseClass} pr-20 ${
                  shouldShowAgeError || isUnderAge
                    ? 'border-chilli/80'
                    : 'border-clinical-white/15 focus:border-lime/75'
                }`}
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
                {t('common:units.yrs')}
              </span>
            </div>
            {shouldShowAgeError && (
              <p role="alert" className="mt-1.5 text-xs text-chilli">
                {errors.age}
              </p>
            )}
          </div>
        </div>

        {/* Under 18 Safeguard */}
        {isUnderAge && (
          <div
            role="status"
            className="rounded-2xl border border-turmeric/50 bg-turmeric/14 p-4 text-clinical-white"
          >
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-turmeric" />
              <div>
                <h2 className="font-display text-base font-medium">
                  {t('journey:safety.under18Title')}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-clinical-white/80">
                  {t('journey:safety.under18Body')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Country (Required) & State/Region (Optional) */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <label
              htmlFor="journey-country-selector"
              className="block font-mono text-xs uppercase tracking-[0.1em] text-clinical-white/70 mb-2"
            >
              {t('journey:aboutYou.countryLabel')} <span className="text-lime">*</span>
            </label>
            <CountrySelector
              id="journey-country-selector"
              value={inputs.countryCode}
              required
              error={
                shouldShowCountryError
                  ? 'Please select your country to continue.'
                  : null
              }
              onChange={(code) => countryContext.selectCountry(code)}
            />
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="journey-state-region"
              className="block font-mono text-xs uppercase tracking-[0.1em] text-clinical-white/70"
            >
              {t('journey:aboutYou.regionLabel')}
            </label>
            <input
              id="journey-state-region"
              type="text"
              placeholder={t('journey:aboutYou.regionPlaceholder')}
              value={inputs.stateRegion || ''}
              onChange={(e) => onChangeField('stateRegion', e.target.value)}
              className={`${inputBaseClass} font-sans mt-2 border-clinical-white/15 focus:border-lime/75`}
            />
          </div>
        </div>

        {/* Measurement System Quick Switch */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-clinical-white/12 bg-dark-surface/65 px-4 py-3">
          <div>
            <span className="block font-mono text-[11px] uppercase tracking-wider text-lime">
              {t('journey:aboutYou.unitPreferenceLabel')}
            </span>
            <span className="text-xs text-clinical-white/65">
              {measurementPreferences.system === 'imperial'
                ? `${t('common:units.imperial')} (ft/in, ${t('common:units.lbs')}, ${t('common:units.flOz')})`
                : `${t('common:units.metric')} (${t('common:units.cm')}, ${t('common:units.kg')}, L)`}
            </span>
          </div>

          <div
            role="group"
            aria-label={t('journey:aboutYou.unitPreferenceLabel')}
            className="inline-flex rounded-full border border-clinical-white/16 bg-night/70 p-0.5"
          >
            {[
              { id: 'metric', label: t('common:units.metric') },
              { id: 'imperial', label: t('common:units.imperial') },
            ].map((sys) => (
              <button
                key={sys.id}
                type="button"
                aria-pressed={measurementPreferences.system === sys.id}
                onClick={() => measurementPreferences.setMeasurementSystem(sys.id)}
                className={`nc-focus-ring-dark min-h-[36px] rounded-full px-3.5 py-1 font-mono text-xs transition-colors cursor-pointer ${
                  measurementPreferences.system === sys.id
                    ? 'bg-lime text-forest-night font-semibold'
                    : 'text-clinical-white/75 hover:text-clinical-white'
                }`}
              >
                {sys.label}
              </button>
            ))}
          </div>
        </div>

        {/* Formula Reference */}
        <fieldset>
          <legend className="font-mono text-xs uppercase tracking-[0.1em] text-clinical-white/70">
            Formula reference
          </legend>
          <div
            role="radiogroup"
            aria-label="Formula reference"
            className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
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
                  className={`nc-focus-ring-dark flex min-h-[54px] flex-col justify-center rounded-2xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-lime/75 bg-leaf/40 text-clinical-white'
                      : 'border-clinical-white/14 bg-dark-surface text-clinical-white/85 hover:border-clinical-white/30'
                  }`}
                >
                  <span className="text-sm font-semibold">{option.label}</span>
                  <span className="mt-0.5 font-mono text-[11px] text-clinical-white/55">
                    {option.shortNote}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-clinical-white/60">
            Formula references are calculation methods used to estimate resting metabolism, not statements about gender identity.
          </p>
        </fieldset>

        {/* Height & Weight */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Height */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={
                  inputs.heightUnit === 'cm'
                    ? 'journey-height-cm'
                    : 'journey-height-ft'
                }
                className="font-mono text-xs uppercase tracking-[0.1em] text-clinical-white/70"
              >
                Height <span className="text-lime">*</span>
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
                  className={`nc-focus-ring-dark min-h-[34px] rounded-full px-3 py-1 font-mono text-xs transition-colors cursor-pointer ${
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
                  className={`nc-focus-ring-dark min-h-[34px] rounded-full px-3 py-1 font-mono text-xs transition-colors cursor-pointer ${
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
                  id="journey-height-cm"
                  type="number"
                  inputMode="decimal"
                  min="100"
                  max="250"
                  step="0.5"
                  placeholder="e.g. 170"
                  value={inputs.heightCm}
                  onChange={(e) => onChangeField('heightCm', e.target.value)}
                  aria-invalid={shouldShowHeightError}
                  className={`${inputBaseClass} pr-12 ${
                    shouldShowHeightError
                      ? 'border-chilli/80'
                      : 'border-clinical-white/15 focus:border-lime/75'
                  }`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
                  cm
                </span>
              </div>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <div className="relative">
                  <input
                    id="journey-height-ft"
                    type="number"
                    inputMode="numeric"
                    min="3"
                    max="8"
                    placeholder="5"
                    aria-label="Height feet"
                    value={inputs.heightFeet}
                    onChange={(e) => onChangeField('heightFeet', e.target.value)}
                    aria-invalid={shouldShowHeightError}
                    className={`${inputBaseClass} pr-10 ${
                      shouldShowHeightError
                        ? 'border-chilli/80'
                        : 'border-clinical-white/15 focus:border-lime/75'
                    }`}
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
                    ft
                  </span>
                </div>
                <div className="relative">
                  <input
                    id="journey-height-in"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="11.9"
                    step="0.5"
                    placeholder="7"
                    aria-label="Height inches"
                    value={inputs.heightInches}
                    onChange={(e) => onChangeField('heightInches', e.target.value)}
                    aria-invalid={shouldShowHeightError}
                    className={`${inputBaseClass} pr-10 ${
                      shouldShowHeightError
                        ? 'border-chilli/80'
                        : 'border-clinical-white/15 focus:border-lime/75'
                    }`}
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
                    in
                  </span>
                </div>
              </div>
            )}

            {shouldShowHeightError && (
              <p role="alert" className="mt-1.5 text-xs text-chilli">
                {errors.height}
              </p>
            )}
          </div>

          {/* Weight */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={
                  inputs.weightUnit === 'kg'
                    ? 'journey-weight-kg'
                    : 'journey-weight-lbs'
                }
                className="font-mono text-xs uppercase tracking-[0.1em] text-clinical-white/70"
              >
                Weight <span className="text-lime">*</span>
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
                  className={`nc-focus-ring-dark min-h-[34px] rounded-full px-3 py-1 font-mono text-xs transition-colors cursor-pointer ${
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
                  className={`nc-focus-ring-dark min-h-[34px] rounded-full px-3 py-1 font-mono text-xs transition-colors cursor-pointer ${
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
                  id="journey-weight-kg"
                  type="number"
                  inputMode="decimal"
                  min="25"
                  max="300"
                  step="0.5"
                  placeholder="e.g. 65"
                  value={inputs.weightKg}
                  onChange={(e) => onChangeField('weightKg', e.target.value)}
                  aria-invalid={shouldShowWeightError}
                  className={`${inputBaseClass} pr-12 ${
                    shouldShowWeightError
                      ? 'border-chilli/80'
                      : 'border-clinical-white/15 focus:border-lime/75'
                  }`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
                  kg
                </span>
              </div>
            ) : (
              <div className="relative mt-2">
                <input
                  id="journey-weight-lbs"
                  type="number"
                  inputMode="decimal"
                  min="55"
                  max="661"
                  step="0.5"
                  placeholder="e.g. 143"
                  value={inputs.weightLbs}
                  onChange={(e) => onChangeField('weightLbs', e.target.value)}
                  aria-invalid={shouldShowWeightError}
                  className={`${inputBaseClass} pr-12 ${
                    shouldShowWeightError
                      ? 'border-chilli/80'
                      : 'border-clinical-white/15 focus:border-lime/75'
                  }`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-clinical-white/45">
                  lbs
                </span>
              </div>
            )}

            {shouldShowWeightError && (
              <p role="alert" className="mt-1.5 text-xs text-chilli">
                {errors.weight}
              </p>
            )}
          </div>
        </div>

        {/* Opt-in remember toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-clinical-white/10 bg-night/40 px-4 py-2.5">
          <label className="inline-flex min-h-[44px] items-center gap-2.5 text-xs text-clinical-white/80 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberOnDevice}
              onChange={(e) => onToggleRemember(e.target.checked)}
              className="h-4 w-4 rounded border-clinical-white/30 bg-dark-surface accent-lime cursor-pointer"
            />
            <span>Remember my profile on this device</span>
          </label>
          <span className="font-mono text-[11px] text-clinical-white/50">
            {rememberOnDevice ? 'Opt-in active' : 'Stays in session only'}
          </span>
        </div>
      </div>

      {/* Right: Desktop contextual preview card */}
      <aside className="hidden lg:block lg:col-span-5 rounded-3xl border border-clinical-white/12 bg-dark-surface/65 p-6 space-y-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-lime">
            Global Profile Snapshot
          </span>
          <h2 className="mt-2 font-display text-xl font-medium text-clinical-white">
            {inputs.name?.trim()
              ? `Welcome, ${inputs.name.trim()}`
              : 'Tailored to your region & units'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-clinical-white/70">
            All metabolic equations stay standardized internally in metric units while adapting display units, food-label context, and currency to your country.
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-3 border-t border-clinical-white/10 pt-4 font-mono text-xs">
          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/70 p-3 col-span-2">
            <dt className="text-[10px] uppercase tracking-wider text-clinical-white/50">
              Country &amp; Region
            </dt>
            <dd className="mt-1 text-sm text-clinical-white">
              {countryContext.isCountrySelected
                ? `${countryContext.flag} ${countryContext.countryName}${
                    inputs.stateRegion?.trim() ? ` · ${inputs.stateRegion.trim()}` : ''
                  }`
                : 'Select country (required)'}
            </dd>
          </div>
          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/70 p-3">
            <dt className="text-[10px] uppercase tracking-wider text-clinical-white/50">
              Age
            </dt>
            <dd className="mt-1 text-sm text-clinical-white">
              {normalized.age ? `${normalized.age} yrs` : '—'}
            </dd>
          </div>
          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/70 p-3">
            <dt className="text-[10px] uppercase tracking-wider text-clinical-white/50">
              Hydration Unit
            </dt>
            <dd className="mt-1 text-sm text-clinical-white">
              {measurementPreferences.volumeUnit === 'fl_oz' ? 'fl oz' : 'Litres (L)'}
            </dd>
          </div>
          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/70 p-3">
            <dt className="text-[10px] uppercase tracking-wider text-clinical-white/50">
              Height (std.)
            </dt>
            <dd className="mt-1 text-sm text-clinical-white">
              {normalized.heightCm ? `${Math.round(normalized.heightCm)} cm` : '—'}
            </dd>
          </div>
          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/70 p-3">
            <dt className="text-[10px] uppercase tracking-wider text-clinical-white/50">
              Weight (std.)
            </dt>
            <dd className="mt-1 text-sm text-clinical-white">
              {normalized.weightKg ? `${roundTo(normalized.weightKg, 1)} kg` : '—'}
            </dd>
          </div>
        </dl>
      </aside>
    </div>
  )
}
