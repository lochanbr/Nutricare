import { HeartHandshake, ShieldAlert, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EXERCISES } from '../../data/exercisesData'

export function RecoverySection({
  weeklySchedule,
  onOpenExerciseDetails,
  onStartRecoveryFlow,
}) {
  const { t } = useTranslation('fitness')
  const scheduledRestDays = weeklySchedule
    .filter((d) => d.isRestOrRecovery)
    .map((d) => d.day)

  const mobilityAndRecoveryPicks = EXERCISES.filter(
    (ex) =>
      ex.category === 'Mobility' ||
      ex.category === 'Flexibility' ||
      ex.category === 'Recovery',
  )

  return (
    <section
      aria-labelledby="fit-recovery-heading"
      className="rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 text-forest-night space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-forest-night/10 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            <HeartHandshake className="h-3.5 w-3.5" />
            <span>{t('recovery.eyebrow')}</span>
          </span>
          <h2
            id="fit-recovery-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl"
          >
            {t('recovery.heading')}
          </h2>
          <p className="mt-1 font-mono text-xs text-forest-night/68">
            Scheduled rest / recovery days this week:{' '}
            <strong>
              {scheduledRestDays.length > 0
                ? scheduledRestDays.join(', ')
                : 'Add at least 1–2 rest days above'}
            </strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartRecoveryFlow(mobilityAndRecoveryPicks.slice(0, 4))}
          className="nc-focus-ring inline-flex w-fit min-h-[44px] items-center gap-1.5 rounded-full bg-leaf px-4 py-2 text-xs font-semibold text-clinical-white hover:bg-forest-night cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{t('recovery.startFlow')}</span>
        </button>
      </div>

      {/* Warm-Up & Cool-Down Essentials */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-forest-night/10 bg-paper/70 p-4 space-y-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-leaf">
            {t('recovery.warmupTitle')}
          </span>
          <ul className="space-y-1.5 text-xs text-forest-night/82">
            <li>• 60 sec easy brisk march or arm swings to raise warmth gradually.</li>
            <li>• 8–10 smooth hip hinges &amp; ankle circles to lubricate joints.</li>
            <li>• 6 slow bodyweight reps of your first exercise pattern before adding weight.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-forest-night/10 bg-paper/70 p-4 space-y-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-leaf">
            {t('recovery.cooldownTitle')}
          </span>
          <ul className="space-y-1.5 text-xs text-forest-night/82">
            <li>• 2 min gentle pace walk while heart rate settles comfortably.</li>
            <li>• 30 sec mild hamstring, calf &amp; chest/shoulder holds without forcing range.</li>
            <li>• 6 slow belly-breathing cycles (4s inhale · 6s exhale) + hydration.</li>
          </ul>
        </div>
      </div>

      {/* Mobility & Stretching Picks */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {mobilityAndRecoveryPicks.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => onOpenExerciseDetails(ex)}
            className="nc-focus-ring rounded-2xl border border-forest-night/12 bg-paper/55 p-4 text-left hover:border-leaf/45 transition-colors cursor-pointer"
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-leaf">
              {ex.category} · {ex.estimatedMinutes} min
            </span>
            <h3 className="mt-1 font-display text-base font-medium text-forest-night">
              {ex.name}
            </h3>
            <p className="mt-1 text-xs text-forest-night/70">
              {ex.instructions.execution}
            </p>
          </button>
        ))}
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-turmeric/40 bg-turmeric/10 p-4 text-xs leading-relaxed text-forest-night/85">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-chilli" />
        <p>
          <strong>Recovery &amp; Pain Safety Reminder:</strong> Muscle mild warmth or tiredness is normal; sharp joint pain, numbness, chest tightness, or dizziness are clear signals to stop resting immediately. Never train through pain or unhealed injuries—consult a qualified healthcare professional or physiotherapist for injury rehabilitation.
        </p>
      </div>
    </section>
  )
}
