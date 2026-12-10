import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Edit3, Globe, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  ACTIVITY_LEVEL_OPTIONS,
  ENERGY_GOAL_OPTIONS,
  FORMULA_REFERENCE_OPTIONS,
} from '../../data/energyCalculatorData'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { cmToFeetInches, kgToLbs } from '../../utils/unitConversions'
import { CountrySelector } from '../common/CountrySelector'

export function NutritionProfile({
  profileInputs,
  validation,
  energyProfile,
  hasJourneyData,
  onUpdateProfileInputs,
}) {
  const { countryContext, measurementPreferences } = useGlobalUser()
  const [editingInline, setEditingInline] = useState(!hasJourneyData)

  const { isValid, isUnderAge, isUnderweight, blocksWeightLoss, errors } =
    validation

  const activeActivity = ACTIVITY_LEVEL_OPTIONS.find(
    (a) => a.id === profileInputs.activityLevel,
  )
  const activeGoal = ENERGY_GOAL_OPTIONS.find(
    (g) => g.id === profileInputs.goal,
  )

  return (
    <section
      aria-labelledby="dp-profile-heading"
      className="rounded-3xl border border-clinical-white/14 bg-dark-surface/80 p-5 sm:p-6 space-y-5 text-clinical-white"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            {hasJourneyData && energyProfile && (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            <span>
              {hasJourneyData && energyProfile
                ? `Synced from My Health Journey${profileInputs.name?.trim() ? ` · ${profileInputs.name.trim()}` : ''}`
                : 'Personal Global Profile'}
            </span>
          </span>
          <h2
            id="dp-profile-heading"
            className="mt-1 font-display text-2xl font-medium text-clinical-white"
          >
            Your daily energy &amp; regional context
          </h2>
          {countryContext.isCountrySelected && (
            <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-clinical-white/75">
              <span>{countryContext.flag}</span>
              <span>{countryContext.countryName}</span>
              {profileInputs.stateRegion?.trim() && (
                <span>· {profileInputs.stateRegion.trim()}</span>
              )}
              <span>· {measurementPreferences.system === 'imperial' ? 'Imperial' : 'Metric'}</span>
              <span>· {countryContext.currencyCode}</span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setEditingInline((prev) => !prev)}
          className="nc-focus-ring-dark inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-forest-night px-3.5 py-1.5 font-mono text-xs text-clinical-white/85 hover:border-lime/55 hover:text-lime cursor-pointer"
        >
          <Edit3 className="h-3.5 w-3.5" />
          <span>{editingInline ? 'Done Editing' : 'Edit Profile'}</span>
        </button>
      </div>

      {/* Summary metrics when calibrated */}
      {energyProfile && validation.canCalculate ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/70 p-3.5">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-clinical-white/55">
              Body Metrics
            </span>
            <span className="mt-1 block font-mono text-xs text-clinical-white">
              {validation.normalized.age} yrs ·{' '}
              {measurementPreferences.system === 'imperial'
                ? (() => {
                    const ftIn = cmToFeetInches(validation.normalized.heightCm)
                    const lbs = Math.round(kgToLbs(validation.normalized.weightKg))
                    return `${ftIn.feet}ft ${ftIn.inches}in · ${lbs} lbs`
                  })()
                : `${Math.round(validation.normalized.heightCm)} cm · ${Math.round(validation.normalized.weightKg)} kg`}
            </span>
          </div>

          <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/70 p-3.5">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-clinical-white/55">
              Activity &amp; Goal
            </span>
            <span className="mt-1 block text-xs font-medium text-clinical-white">
              {activeActivity?.label} · {activeGoal?.label}
            </span>
          </div>

          <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/70 p-3.5">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-clinical-white/55">
              Maintenance (TDEE)
            </span>
            <span className="mt-1 block font-mono text-sm font-medium text-clinical-white">
              ~{energyProfile.tdee.toLocaleString('en-US')} kcal
            </span>
          </div>

          <div className="rounded-2xl border border-lime/35 bg-leaf/25 p-3.5">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-lime">
              Goal Target Range
            </span>
            <span className="mt-1 block font-mono text-sm font-medium text-lime">
              {energyProfile.goalTarget.min.toLocaleString('en-US')}–
              {energyProfile.goalTarget.max.toLocaleString('en-US')} kcal
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-turmeric/40 bg-turmeric/10 p-4 text-xs leading-relaxed text-clinical-white/85 space-y-2">
          <p>
            {isUnderAge
              ? 'Adult calorie targets are not generated for ages under 18. Please consult a qualified healthcare professional or paediatric dietitian.'
              : blocksWeightLoss
                ? 'Weight-loss targets are paused when BMI is below 18.5. Please switch to Maintain or Gain Weight, or consult a healthcare professional.'
                : 'Your Health Journey profile is not calibrated yet. Enter your basic details below (or complete My Health Journey) to personalize your daily calorie target—illustrative balanced meals are shown meanwhile.'}
          </p>
          {!hasJourneyData && !isUnderAge && (
            <Link
              to="/journey"
              className="inline-flex font-mono text-[11px] text-lime underline underline-offset-2"
            >
              Or complete full 4-step My Health Journey →
            </Link>
          )}
        </div>
      )}

      {/* Inline Setup Form when missing or user clicks Edit Profile */}
      {editingInline && (
        <div className="space-y-4 border-t border-clinical-white/10 pt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="dp-country-selector" className="block font-mono text-[11px] uppercase text-clinical-white/65 mb-1.5">
                Country *
              </label>
              <CountrySelector
                id="dp-country-selector"
                value={profileInputs.countryCode}
                required
                onChange={(code) => countryContext.selectCountry(code)}
              />
            </div>

            <div>
              <label htmlFor="dp-state" className="block font-mono text-[11px] uppercase text-clinical-white/65">
                State / Region (optional)
              </label>
              <input
                id="dp-state"
                type="text"
                placeholder="e.g. California, Tokyo, Kerala"
                value={profileInputs.stateRegion || ''}
                onChange={(e) => onUpdateProfileInputs({ stateRegion: e.target.value })}
                className="nc-focus-ring-dark mt-1.5 min-h-[50px] w-full rounded-2xl border border-clinical-white/16 bg-forest-night px-3.5 text-sm text-clinical-white"
              />
            </div>

            <div>
              <label htmlFor="dp-system" className="block font-mono text-[11px] uppercase text-clinical-white/65">
                Measurement System
              </label>
              <select
                id="dp-system"
                value={measurementPreferences.system}
                onChange={(e) => measurementPreferences.setMeasurementSystem(e.target.value)}
                className="nc-focus-ring-dark mt-1.5 min-h-[50px] w-full rounded-2xl border border-clinical-white/16 bg-forest-night px-3.5 text-xs text-clinical-white"
              >
                <option value="metric">Metric (cm, kg, litres)</option>
                <option value="imperial">Imperial (ft/in, lbs, fl oz)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="dp-age" className="block font-mono text-[11px] uppercase text-clinical-white/65">
              Age (18+ years)
            </label>
            <input
              id="dp-age"
              type="number"
              min="1"
              max="120"
              placeholder="e.g. 26"
              value={profileInputs.age}
              onChange={(e) => onUpdateProfileInputs({ age: e.target.value })}
              className="nc-focus-ring-dark mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/16 bg-forest-night px-3 font-mono text-sm text-clinical-white"
            />
            {errors.age && profileInputs.age !== '' && (
              <p className="mt-1 text-[11px] text-chilli">{errors.age}</p>
            )}
          </div>

          <div>
            <label htmlFor="dp-height" className="block font-mono text-[11px] uppercase text-clinical-white/65">
              Height (cm)
            </label>
            <input
              id="dp-height"
              type="number"
              min="100"
              max="250"
              placeholder="e.g. 170"
              value={profileInputs.heightCm}
              onChange={(e) =>
                onUpdateProfileInputs({ heightUnit: 'cm', heightCm: e.target.value })
              }
              className="nc-focus-ring-dark mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/16 bg-forest-night px-3 font-mono text-sm text-clinical-white"
            />
            {errors.height && profileInputs.heightCm !== '' && (
              <p className="mt-1 text-[11px] text-chilli">{errors.height}</p>
            )}
          </div>

          <div>
            <label htmlFor="dp-weight" className="block font-mono text-[11px] uppercase text-clinical-white/65">
              Weight (kg)
            </label>
            <input
              id="dp-weight"
              type="number"
              min="25"
              max="300"
              placeholder="e.g. 64"
              value={profileInputs.weightKg}
              onChange={(e) =>
                onUpdateProfileInputs({ weightUnit: 'kg', weightKg: e.target.value })
              }
              className="nc-focus-ring-dark mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/16 bg-forest-night px-3 font-mono text-sm text-clinical-white"
            />
            {errors.weight && profileInputs.weightKg !== '' && (
              <p className="mt-1 text-[11px] text-chilli">{errors.weight}</p>
            )}
          </div>

          <div>
            <label htmlFor="dp-formula" className="block font-mono text-[11px] uppercase text-clinical-white/65">
              Formula Reference
            </label>
            <select
              id="dp-formula"
              value={profileInputs.formulaRef}
              onChange={(e) =>
                onUpdateProfileInputs({ formulaRef: e.target.value })
              }
              className="nc-focus-ring-dark mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/16 bg-forest-night px-3 text-xs text-clinical-white"
            >
              {FORMULA_REFERENCE_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="dp-activity" className="block font-mono text-[11px] uppercase text-clinical-white/65">
              Activity Level
            </label>
            <select
              id="dp-activity"
              value={profileInputs.activityLevel}
              onChange={(e) =>
                onUpdateProfileInputs({ activityLevel: e.target.value })
              }
              className="nc-focus-ring-dark mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/16 bg-forest-night px-3 text-xs text-clinical-white"
            >
              {ACTIVITY_LEVEL_OPTIONS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label} ({a.multiplier})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="dp-goal" className="block font-mono text-[11px] uppercase text-clinical-white/65">
              Health Goal
            </label>
            <select
              id="dp-goal"
              value={profileInputs.goal}
              onChange={(e) => onUpdateProfileInputs({ goal: e.target.value })}
              className="nc-focus-ring-dark mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/16 bg-forest-night px-3 text-xs text-clinical-white"
            >
              {ENERGY_GOAL_OPTIONS.map((g) => (
                <option
                  key={g.id}
                  value={g.id}
                  disabled={g.id === 'lose' && isUnderweight}
                >
                  {g.label}
                  {g.id === 'lose' && isUnderweight ? ' (Paused below BMI 18.5)' : ''}
                </option>
              ))}
            </select>
          </div>
          </div>
        </div>
      )}

      {/* Country-Aware Food Tradition Context */}
      {countryContext.isCountrySelected && (
        <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/60 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <Globe className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-lime">
                Familiar staples in {countryContext.countryName}
              </span>
              <p className="mt-0.5 text-clinical-white/75">
                Examples: {countryContext.foodExamples.join(' · ')}. You can explore any cuisine style below regardless of country.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Safety reminder */}
      {(isUnderAge || !isValid) && (
        <div className="flex items-start gap-2 text-[11px] text-clinical-white/65">
          {isUnderAge ? (
            <ShieldAlert className="h-4 w-4 shrink-0 text-turmeric" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 text-turmeric" />
          )}
          <span>
            Educational meal planning only — not a substitute for individualized dietetic care during pregnancy, breastfeeding, or medical conditions.
          </span>
        </div>
      )}
    </section>
  )
}
