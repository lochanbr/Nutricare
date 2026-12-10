import { ArrowLeftRight, Bookmark, Play, RefreshCw, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DURATION_OPTIONS } from '../../data/exercisesData'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { translateWorkoutCategory } from '../../i18n/contentTranslator'
import { estimateRoutineDurationMinutes } from '../../utils/fitnessPlannerUtils'
import { ExerciseDemonstration } from './ExerciseDemonstration'

export function ExercisePlanner({
  routineName,
  routineExercises,
  savedRoutineMessage,
  onChangeDuration,
  onRegenerateRoutine,
  onRemoveExercise,
  onOpenSwapModal,
  onOpenDetails,
  onSaveRoutine,
  onStartWorkout,
}) {
  const { t } = useTranslation(['fitness', 'common'])
  const { fitnessPreferences } = useGlobalUser()
  const estimatedMins = estimateRoutineDurationMinutes(routineExercises)

  return (
    <section
      aria-labelledby="fit-planner-heading"
      className="rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 text-forest-night space-y-6"
    >
      <div className="flex flex-col gap-4 border-b border-forest-night/10 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            {t('fitness:planner.eyebrow')}
          </span>
          <h2
            id="fit-planner-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl"
          >
            {routineName || t('fitness:planner.defaultTitle')}
          </h2>
          <p className="mt-1 font-mono text-xs text-forest-night/68">
            {routineExercises.length} · Est. {estimatedMins} {t('common:units.min')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div>
            <label htmlFor="fit-routine-duration" className="sr-only">
              Adjust routine duration
            </label>
            <select
              id="fit-routine-duration"
              value={fitnessPreferences.durationMinutes}
              onChange={(e) => onChangeDuration(e.target.value)}
              className="nc-focus-ring min-h-[44px] rounded-full border border-forest-night/16 bg-paper px-3.5 py-2 font-mono text-xs font-medium text-forest-night"
            >
              {DURATION_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  Duration: {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onRegenerateRoutine}
            className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-forest-night/16 bg-paper px-4 py-2 font-mono text-xs font-medium text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t('fitness:planner.autoBuild')}</span>
          </button>

          <button
            type="button"
            onClick={onSaveRoutine}
            className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-forest-night/16 bg-paper px-4 py-2 font-mono text-xs font-medium text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>{t('fitness:planner.saveRoutine')}</span>
          </button>

          <button
            type="button"
            disabled={routineExercises.length === 0}
            onClick={onStartWorkout}
            className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-leaf px-5 py-2 text-xs font-semibold text-clinical-white hover:bg-forest-night disabled:opacity-45 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            <span>{t('fitness:planner.startWorkout')}</span>
          </button>
        </div>
      </div>

      {savedRoutineMessage && (
        <p className="rounded-xl bg-mint px-4 py-2 font-mono text-xs text-leaf">
          {savedRoutineMessage}
        </p>
      )}

      {routineExercises.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {routineExercises.map((ex, idx) => (
            <article
              key={`${ex.id}-${idx}`}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-forest-night/12 bg-paper/65 p-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
                <div className="sm:col-span-5">
                  <ExerciseDemonstration exercise={ex} compact />
                </div>

                <div className="sm:col-span-7 space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-leaf">
                    <span>
                      0{idx + 1} · {translateWorkoutCategory(ex.category, t)}
                    </span>
                    <span>{ex.difficulty}</span>
                  </div>
                  <h3 className="font-display text-lg font-medium text-forest-night">
                    {ex.name}
                  </h3>
                  <p className="text-xs text-forest-night/72">
                    Target: {ex.primaryMuscles.join(', ')}
                  </p>
                  <p className="font-mono text-xs text-forest-night/80">
                    {ex.sets} sets · {ex.reps} · Rest {ex.restSeconds}s
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-forest-night/10 pt-3">
                <button
                  type="button"
                  onClick={() => onOpenDetails(ex)}
                  className="nc-focus-ring min-h-[40px] rounded-full border border-forest-night/15 bg-clinical-white px-3.5 py-1.5 text-xs font-medium text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
                >
                  {t('fitness:planner.instructionsSafety')}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSwapModal(ex, 'Routine')}
                    className="nc-focus-ring inline-flex min-h-[40px] items-center gap-1 rounded-full bg-leaf px-3.5 py-1.5 text-xs font-medium text-clinical-white hover:bg-forest-night cursor-pointer"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>{t('fitness:planner.replace')}</span>
                  </button>

                  <button
                    type="button"
                    aria-label={`Remove ${ex.name} from routine`}
                    onClick={() => onRemoveExercise(ex.id)}
                    className="nc-focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full border border-forest-night/14 bg-clinical-white text-forest-night/65 hover:border-chilli hover:text-chilli cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-forest-night/12 bg-paper/65 p-6 text-center text-xs text-forest-night/75">
          Your routine list is currently empty. Add exercises from the Smart Exercise Library below or click Auto-Build above.
        </div>
      )}
    </section>
  )
}
