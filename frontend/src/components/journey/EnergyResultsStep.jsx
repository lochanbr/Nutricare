import { EnergyRingVisualization } from '../../sections/EnergyRing/EnergyRingVisualization'
import { EnergySafetyNotice } from '../../sections/EnergyRing/EnergySafetyNotice'
import { FormulaExplanation } from '../../sections/EnergyRing/FormulaExplanation'
import { MacroPlate } from '../../sections/EnergyRing/MacroPlate'

function formatKcal(value) {
  if (!Number.isFinite(value)) return '—'
  return value.toLocaleString('en-US')
}

export function EnergyResultsStep({
  profile,
  validation,
  goal,
  rememberOnDevice,
  onToggleRemember,
  onSelectMaintain,
}) {
  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-lime">
          Step 04 · Your Energy
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-clinical-white sm:text-4xl">
          Your personal energy blueprint.
        </h1>
        <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-clinical-white/75">
          Here is your estimated daily energy balance based on the Mifflin-St Jeor resting equation, your daily rhythm, and your selected goal.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left / Top: Signature Dual-Arc Energy Ring & Core Metrics */}
        <div className="lg:col-span-6 space-y-5">
          <EnergyRingVisualization
            profile={profile}
            validation={validation}
            goal={goal}
            isExampleProfile={false}
            showHandoffThread={false}
          />

          {/* Clear breakdown cards for BMR, TDEE, Maintenance, and Goal Target */}
          {profile && (
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/70 p-4">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-clinical-white/60">
                  Resting Energy (BMR)
                </span>
                <span className="mt-1 block font-display text-xl font-medium text-[#79D2A0]">
                  {formatKcal(profile.bmr)} kcal
                </span>
                <span className="mt-1 block text-xs text-clinical-white/55">
                  Inner ring · At rest
                </span>
              </div>

              <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/70 p-4">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-clinical-white/60">
                  Daily Burn (TDEE)
                </span>
                <span className="mt-1 block font-display text-xl font-medium text-clinical-white">
                  {formatKcal(profile.tdee)} kcal
                </span>
                <span className="mt-1 block text-xs text-clinical-white/55">
                  Outer ring · ×{profile.multiplier}
                </span>
              </div>

              <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/70 p-4">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-clinical-white/60">
                  Maintenance Range
                </span>
                <span className="mt-1 block font-mono text-sm font-medium text-clinical-white">
                  {formatKcal(profile.maintenanceRange.min)}–
                  {formatKcal(profile.maintenanceRange.max)} kcal
                </span>
                <span className="mt-1 block text-xs text-clinical-white/55">
                  Steady baseline
                </span>
              </div>

              <div className="rounded-2xl border border-lime/35 bg-leaf/25 p-4">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-lime">
                  Goal Estimate
                </span>
                <span className="mt-1 block font-mono text-sm font-medium text-lime">
                  {formatKcal(profile.goalTarget.min)}–
                  {formatKcal(profile.goalTarget.max)} kcal
                </span>
                <span className="mt-1 block text-xs text-clinical-white/75">
                  Conservative daily range
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right / Bottom: Macro Plate, Calculation Explanation & Safety Notice */}
        <div className="lg:col-span-6 space-y-5">
          <MacroPlate
            macros={profile?.macros}
            canCalculate={validation.canCalculate}
          />

          <FormulaExplanation
            title="Understand your calculations"
            multiplier={profile?.multiplier}
          />

          <EnergySafetyNotice
            validation={validation}
            profile={profile}
            goal={goal}
            onSelectMaintain={onSelectMaintain}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-clinical-white/10 bg-night/45 px-4 py-2.5">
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
              {rememberOnDevice ? 'Saved locally only' : 'Not saved automatically'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
