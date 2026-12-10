import { ArrowLeftRight, Moon, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DURATION_OPTIONS } from '../../data/exercisesData'
import { translateDayName } from '../../i18n/contentTranslator'

export function WorkoutSchedule({
  dayPlan,
  onToggleRestDay,
  onOpenExerciseDetails,
  onReplaceExercise,
  onStartDaySession,
}) {
  const { t } = useTranslation(['fitness', 'common'])
  if (!dayPlan) return null

  return (
    <div className="rounded-2xl border border-clinical-white/14 bg-dark-surface/85 p-5 sm:p-6 space-y-5 text-clinical-white">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-clinical-white/12 pb-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            {translateDayName(dayPlan.day, t)} · {dayPlan.isRestOrRecovery ? t('fitness:categories.recovery') : `~${dayPlan.estimatedMinutes} ${t('common:units.min')}`}
          </span>
          <h3 className="mt-1 font-display text-2xl font-medium text-clinical-white">
            {dayPlan.title}
          </h3>
          <p className="mt-1 text-xs text-clinical-white/74">
            Focus muscle groups: <strong className="text-clinical-white">{dayPlan.focusMuscles}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleRestDay(dayPlan.day)}
            className="nc-focus-ring-dark inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-clinical-white/20 bg-forest-night px-4 py-2 font-mono text-xs text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
          >
            <Moon className="h-3.5 w-3.5" />
            <span>
              {dayPlan.isRestOrRecovery ? t('fitness:trainer.convertTrain') : t('fitness:trainer.markRest')}
            </span>
          </button>

          {!dayPlan.isRestOrRecovery && dayPlan.exercises.length > 0 && (
            <button
              type="button"
              onClick={() => onStartDaySession(dayPlan)}
              className="nc-focus-ring-dark inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Start {dayPlan.day.slice(0, 3)} Session</span>
            </button>
          )}
        </div>
      </div>

      {/* Warm-up and Cool-down guidance */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-xl border border-clinical-white/10 bg-forest-night/70 p-3">
          <span className="block font-mono text-[10px] uppercase text-lime">
            {t('fitness:trainer.warmup')}
          </span>
          <p className="mt-1 text-clinical-white/80">{dayPlan.warmupNote}</p>
        </div>
        <div className="rounded-xl border border-clinical-white/10 bg-forest-night/70 p-3">
          <span className="block font-mono text-[10px] uppercase text-lime">
            {t('fitness:trainer.cooldown')}
          </span>
          <p className="mt-1 text-clinical-white/80">{dayPlan.cooldownNote}</p>
        </div>
      </div>

      {/* Exercise rows */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {dayPlan.exercises.map((ex, idx) => (
          <div
            key={`${dayPlan.day}-${ex.id}-${idx}`}
            className="flex flex-col justify-between rounded-2xl border border-clinical-white/12 bg-forest-night/75 p-4 space-y-3"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] uppercase text-lime">
                <span>
                  Exercise 0{idx + 1} · {ex.category}
                </span>
                <span>{ex.difficulty}</span>
              </div>
              <h4 className="mt-1 font-display text-lg font-medium text-clinical-white">
                {ex.name}
              </h4>
              <p className="mt-0.5 text-xs text-clinical-white/70">
                Muscles: {ex.primaryMuscles.join(', ')}
              </p>
              <p className="mt-1 font-mono text-xs text-clinical-white/85">
                {ex.sets} sets · {ex.reps} · Rest {ex.restSeconds}s
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onOpenExerciseDetails(ex)}
                className="nc-focus-ring-dark min-h-[40px] flex-1 rounded-full border border-clinical-white/18 px-3 py-1.5 text-xs font-medium text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
              >
                {t('fitness:trainer.instructions')}
              </button>
              <button
                type="button"
                onClick={() => onReplaceExercise(dayPlan.day, idx, ex)}
                className="nc-focus-ring-dark inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-full bg-leaf px-3 py-1.5 text-xs font-medium text-clinical-white hover:bg-lime hover:text-forest-night cursor-pointer"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>{t('fitness:trainer.substitute')}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <p className="font-mono text-[10px] text-clinical-white/55">
        Session structures adapt to your {DURATION_OPTIONS.find((d) => d.id)?.label ? 'selected workout profile' : ''}—customize days freely or take extra rest whenever tired.
      </p>
    </div>
  )
}
