import { AlertTriangle, ShieldAlert } from 'lucide-react'

export function EnergySafetyNotice({
  validation,
  profile,
  goal,
  onSelectMaintain,
}) {
  const { isUnderAge, isUnderweight, blocksWeightLoss } = validation
  const hitsConservativeFloor =
    Boolean(profile?.goalTarget?.hitsConservativeFloor) && goal === 'lose'

  return (
    <div className="space-y-3">
      {/* Under 18 safeguard */}
      {isUnderAge && (
        <div
          role="status"
          className="rounded-2xl border border-turmeric/45 bg-turmeric/12 p-4 text-clinical-white"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-turmeric" />
            <div>
              <h3 className="font-display text-base font-medium text-clinical-white">
                Designed for adults (18 and older)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-clinical-white/80">
                Adult calorie equations and weight-loss targets are not suitable during growth and adolescence. Please consult a qualified healthcare professional or paediatric dietitian for age-appropriate nutrition guidance.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Underweight safeguard (BMI < 18.5) */}
      {!isUnderAge && isUnderweight && (
        <div
          role="status"
          className="rounded-2xl border border-turmeric/45 bg-turmeric/12 p-4 text-clinical-white"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-turmeric" />
            <div>
              <h3 className="font-display text-base font-medium text-clinical-white">
                {blocksWeightLoss
                  ? 'Weight-loss estimate is not shown'
                  : 'Guidance note for lower body weight'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-clinical-white/80">
                Based on the height and weight entered, weight-loss calorie deficits are not appropriate here. This screening check is not a medical diagnosis—we recommend speaking with a qualified healthcare professional before making calorie changes.
              </p>
              {blocksWeightLoss && (
                <button
                  type="button"
                  onClick={onSelectMaintain}
                  className="nc-focus-ring-dark mt-2.5 inline-flex min-h-[36px] items-center rounded-full border border-lime/50 bg-forest-night px-3 py-1 font-mono text-[11px] text-lime hover:bg-lime/15 cursor-pointer"
                >
                  Switch to Maintain Weight
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Conservative calorie floor caution */}
      {!isUnderAge && !blocksWeightLoss && hitsConservativeFloor && (
        <div
          role="note"
          className="rounded-2xl border border-turmeric/35 bg-dark-surface/80 p-3.5 text-xs leading-relaxed text-clinical-white/78"
        >
          <span className="font-mono text-[11px] uppercase tracking-wider text-turmeric">
            Conservative floor applied ·{' '}
          </span>
          NutriCare does not display extreme calorie-restriction targets below 1,200 kcal/day. Consider a smaller deficit or speaking with a nutrition professional.
        </div>
      )}

      {/* Always-visible general health & clinical disclaimer */}
      <div className="rounded-2xl border border-clinical-white/10 bg-night/45 p-4 text-xs leading-relaxed text-clinical-white/65">
        <p>
          <strong className="font-medium text-clinical-white/85">Important note:</strong>{' '}
          Energy Ring estimates are general educational ranges, not medically exact prescriptions. This calculator is not designed to provide personalized medical nutrition advice during pregnancy, breastfeeding, recovery from eating disorders, or for conditions that alter nutritional requirements.
        </p>
      </div>
    </div>
  )
}
