import { ArrowLeftRight, Info, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EXERCISES, WORKOUT_CATEGORIES } from '../../data/exercisesData'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { translateWorkoutCategory } from '../../i18n/contentTranslator'
import { isExerciseCompatible } from '../../utils/fitnessPlannerUtils'
import { ExerciseDemonstration } from './ExerciseDemonstration'

export function ExerciseLibrary({
  selectedCategory,
  onSelectCategory,
  routineIds,
  onAddExercise,
  onReplaceWithModal,
  onOpenDetails,
}) {
  const { t } = useTranslation(['fitness', 'common'])
  const { fitnessPreferences, recommendationContext } = useGlobalUser()
  const validation = recommendationContext.profileValidation

  const compatibleExercises = EXERCISES.filter((ex) => {
    if (!isExerciseCompatible(ex, fitnessPreferences, validation)) return false
    if (selectedCategory === 'All') return true
    return ex.category === selectedCategory
  })

  return (
    <section
      aria-labelledby="fit-library-heading"
      className="rounded-3xl border border-forest-night/12 bg-sage-mist/60 p-5 sm:p-7 text-forest-night space-y-5"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            {t('fitness:library.eyebrow')}
          </span>
          <h2
            id="fit-library-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl"
          >
            {t('fitness:library.heading')}
          </h2>
          <p className="mt-1 text-xs text-forest-night/74">
            Showing exercises compatible with your experience ({fitnessPreferences.experience}), location ({fitnessPreferences.location}), and equipment.
          </p>
        </div>
        <span className="font-mono text-xs text-leaf">
          {compatibleExercises.length} matching exercises
        </span>
      </div>

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Workout categories"
        className="flex flex-wrap gap-2"
      >
        {WORKOUT_CATEGORIES.map((category) => {
          const active = selectedCategory === category
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectCategory(category)}
              className={`nc-focus-ring min-h-[42px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-leaf bg-leaf text-clinical-white'
                  : 'border-forest-night/14 bg-clinical-white text-forest-night hover:border-leaf/45'
              }`}
            >
              {translateWorkoutCategory(category, t)}
            </button>
          )
        })}
      </div>

      {compatibleExercises.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {compatibleExercises.map((ex) => {
            const inRoutine = routineIds.includes(ex.id)
            return (
              <article
                key={ex.id}
                className="flex flex-col justify-between rounded-3xl border border-forest-night/12 bg-clinical-white p-4 space-y-4"
              >
                <div className="space-y-3">
                  <ExerciseDemonstration exercise={ex} compact />

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 font-mono text-[10px] uppercase tracking-wider text-leaf">
                      <span>{ex.category} · {ex.difficulty}</span>
                      <span>~{ex.estimatedMinutes} min · {ex.sets}×{ex.reps}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-medium text-forest-night">
                      {ex.name}
                    </h3>
                    <p className="mt-1 text-xs text-forest-night/72">
                      <strong>Muscles:</strong> {ex.primaryMuscles.join(', ')}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-forest-night/60">
                      Equipment: {ex.equipmentRequired.join(', ').replace(/_/g, ' ')}
                    </p>
                  </div>

                  <p className="text-xs leading-relaxed text-forest-night/75">
                    {ex.instructions.execution}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-forest-night/10 pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenDetails(ex)}
                    className="nc-focus-ring inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full border border-forest-night/15 bg-paper px-3 py-1.5 text-xs font-medium text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
                  >
                    <Info className="h-3.5 w-3.5" />
                    <span>{t('fitness:library.formGuide')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onReplaceWithModal(ex)}
                    className="nc-focus-ring inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full border border-forest-night/15 bg-paper px-3 py-1.5 text-xs font-medium text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>{t('fitness:library.substitutes')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAddExercise(ex)}
                    className={`nc-focus-ring inline-flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      inRoutine
                        ? 'bg-mint text-leaf'
                        : 'bg-leaf text-clinical-white hover:bg-forest-night'
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{inRoutine ? t('fitness:library.inRoutine') : t('fitness:library.addToRoutine')}</span>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-forest-night/12 bg-clinical-white p-5 text-xs text-forest-night/75">
          No exercises in {selectedCategory} match your current experience or equipment selection. Try selecting All or adding another equipment option above.
        </div>
      )}
    </section>
  )
}
