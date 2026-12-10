import { motion } from 'framer-motion'
import { ORGANIC_EASE } from '../../components/animations/motionTokens'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'

const OUTER_RADIUS = 136
const INNER_RADIUS = 112
const OUTER_CIRCUMFERENCE = 2 * Math.PI * OUTER_RADIUS
const INNER_CIRCUMFERENCE = 2 * Math.PI * INNER_RADIUS
const SCALE_MAX_KCAL = 3800

function formatKcal(value) {
  if (!Number.isFinite(value)) return '—'
  return value.toLocaleString('en-US')
}

export function EnergyRingVisualization({
  profile,
  validation,
  goal,
  isExampleProfile = false,
  onLoadExample,
  showHandoffThread = true,
}) {
  const prefersReduced = useReducedMotionPreference()
  const { canCalculate, isUnderAge, blocksWeightLoss, isValid } = validation

  // Clamp arc sweep cleanly between 16% and 95% when active so arcs always remain legible
  const outerRatio = canCalculate && profile
    ? Math.min(0.95, Math.max(0.16, profile.goalTarget.midpoint / SCALE_MAX_KCAL))
    : 0.14

  const innerRatio = canCalculate && profile
    ? Math.min(outerRatio - 0.08, Math.max(0.12, profile.bmr / SCALE_MAX_KCAL))
    : 0.1

  const outerOffset = OUTER_CIRCUMFERENCE * (1 - outerRatio)
  const innerOffset = INNER_CIRCUMFERENCE * (1 - innerRatio)

  const goalBadgeMap = {
    lose: 'LOSE WEIGHT · ESTIMATE',
    maintain: 'MAINTENANCE · ESTIMATE',
    gain: 'GAIN WEIGHT · ESTIMATE',
  }

  return (
    <div className="relative flex flex-col items-center rounded-3xl border border-clinical-white/12 bg-dark-surface/75 px-5 pt-5 pb-7 sm:px-8 sm:pb-8">
      {showHandoffThread && (
        <svg
          width="32"
          height="34"
          viewBox="0 0 32 34"
          fill="none"
          aria-hidden="true"
          className="-mt-5 mb-1 shrink-0"
        >
          <path
            d="M 16 0 L 16 34"
            stroke="#B7F34A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="16" cy="30" r="3.5" fill="#B7F34A" />
        </svg>
      )}

      {/* Subtle status tag */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-full border border-clinical-white/14 bg-forest-night/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-lime">
          {canCalculate ? goalBadgeMap[goal] || 'DAILY ENERGY' : 'CALIBRATION PAUSED'}
        </span>
        {isExampleProfile && canCalculate && (
          <span className="rounded-full border border-clinical-white/12 bg-night/50 px-2.5 py-1 font-mono text-[10px] text-clinical-white/60">
            Example baseline · Edit left to personalize
          </span>
        )}
      </div>

      {/* Dual-Arc Energy Ring SVG */}
      <div className="relative flex w-full max-w-[330px] items-center justify-center aspect-square">
        <svg
          viewBox="0 0 340 340"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={
            canCalculate && profile
              ? `Daily energy target approximately ${profile.goalTarget.midpoint} kilocalories, estimated maintenance ${profile.tdee} kilocalories, resting energy ${profile.bmr} kilocalories.`
              : 'Energy Ring waiting for valid adult calibration details.'
          }
        >
          {/* Outer track (TDEE / Daily Energy) */}
          <circle
            cx="170"
            cy="170"
            r={OUTER_RADIUS}
            fill="none"
            stroke="rgba(251, 253, 251, 0.1)"
            strokeWidth="10"
          />

          {/* Inner track (BMR / Resting Energy) */}
          <circle
            cx="170"
            cy="170"
            r={INNER_RADIUS}
            fill="none"
            stroke="rgba(251, 253, 251, 0.08)"
            strokeWidth="7"
          />

          {/* Outer animated arc: Daily Energy Target */}
          <motion.circle
            cx="170"
            cy="170"
            r={OUTER_RADIUS}
            fill="none"
            stroke={canCalculate ? '#B7F34A' : 'rgba(183, 243, 74, 0.25)'}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={OUTER_CIRCUMFERENCE}
            initial={false}
            animate={{ strokeDashoffset: outerOffset }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { duration: 0.75, ease: ORGANIC_EASE }
            }
          />

          {/* Inner animated arc: Resting Energy (BMR) */}
          <motion.circle
            cx="170"
            cy="170"
            r={INNER_RADIUS}
            fill="none"
            stroke={canCalculate ? '#4CA476' : 'rgba(76, 164, 118, 0.25)'}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={INNER_CIRCUMFERENCE}
            initial={false}
            animate={{ strokeDashoffset: innerOffset }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { duration: 0.85, ease: ORGANIC_EASE }
            }
          />
        </svg>

        {/* Center Readout positioned strictly inside inner ring */}
        <div className="absolute inset-[18%] flex flex-col items-center justify-center text-center">
          {canCalculate && profile ? (
            <>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-clinical-white/60">
                DAILY ENERGY
              </span>
              <div className="mt-1 font-display text-3xl font-semibold tracking-tight text-clinical-white sm:text-[2.15rem]">
                {formatKcal(profile.goalTarget.midpoint)}{' '}
                <span className="font-mono text-sm font-normal text-lime">kcal</span>
              </div>
              <span className="mt-1 rounded-full bg-clinical-white/8 px-2.5 py-0.5 font-mono text-[10px] text-lime/90">
                Range: {formatKcal(profile.goalTarget.min)}–{formatKcal(profile.goalTarget.max)}
              </span>

              <div className="my-2.5 h-px w-20 bg-clinical-white/12" aria-hidden="true" />

              <div className="grid grid-cols-2 gap-3 text-center">
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-clinical-white/55">
                    Maintenance
                  </span>
                  <span className="mt-0.5 block font-mono text-xs font-medium text-clinical-white">
                    {formatKcal(profile.tdee)} kcal
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-clinical-white/55">
                    Resting (BMR)
                  </span>
                  <span className="mt-0.5 block font-mono text-xs font-medium text-[#79D2A0]">
                    {formatKcal(profile.bmr)} kcal
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="px-3">
              <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-turmeric">
                {isUnderAge
                  ? '18+ Only'
                  : blocksWeightLoss
                    ? 'Guidance Needed'
                    : 'Waiting for Details'}
              </span>
              <p className="mt-2 text-xs leading-relaxed text-clinical-white/72">
                {isUnderAge
                  ? 'Adult calorie estimates are hidden for ages under 18.'
                  : blocksWeightLoss
                    ? 'Weight-loss targets are paused when BMI is below 18.5.'
                    : 'Enter valid age, height, and weight to calibrate your ring.'}
              </p>
              {!isValid && !isUnderAge && (
                <button
                  type="button"
                  onClick={onLoadExample}
                  className="nc-focus-ring-dark mt-3 inline-flex min-h-[36px] items-center rounded-full border border-lime/40 px-3 py-1 font-mono text-[11px] text-lime hover:bg-lime/15 cursor-pointer"
                >
                  Load example
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Ring Legend + Maintenance range note */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs">
        <span className="inline-flex items-center gap-2 text-clinical-white/80">
          <span className="h-2.5 w-2.5 rounded-full bg-lime" aria-hidden="true" />
          <span className="font-mono text-[11px]">Outer: TDEE / Target</span>
        </span>
        <span className="inline-flex items-center gap-2 text-clinical-white/80">
          <span className="h-2.5 w-2.5 rounded-full bg-[#4CA476]" aria-hidden="true" />
          <span className="font-mono text-[11px]">Inner: Resting BMR</span>
        </span>
      </div>

      {canCalculate && profile && (
        <p className="mt-3 text-center text-xs leading-relaxed text-clinical-white/62">
          Estimated maintenance range:{' '}
          <span className="font-mono text-clinical-white/85">
            {formatKcal(profile.maintenanceRange.min)}–{formatKcal(profile.maintenanceRange.max)} kcal/day
          </span>
          . Individual energy needs can differ from equation estimates.
        </p>
      )}
    </div>
  )
}
