import { useState } from 'react'
import { AlertCircle, ArrowLeft, PlusCircle, ShieldAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { CreditsDisclosure } from '../../components/fitness/CreditsDisclosure'
import { FitnessLayout } from '../../components/fitness/FitnessLayout'
import { MuscleBodyMap } from '../../components/fitness/MuscleBodyMap'
import { VisualRenderer } from '../../components/fitness/VisualRenderer'
import { useFitness } from '../../context/FitnessContext'
import { PATTERN_FORM_GUIDANCE, PRESCRIPTION_RULES } from '../../data/fitness/rulesConfig'
import { getAlternativeExercises } from '../../services/fitness/exerciseRepository'
import { resolveVisual } from '../../utils/fitness/visualResolver'

export function ExerciseDetailPage() {
  const { id } = useParams()
  const { t } = useTranslation('fitness')
  const { catalogState, preferences, activePlan, savePlan } = useFitness()

  const decodedId = id ? decodeURIComponent(id) : ''
  const exercise = catalogState.exercises.find((e) => e.id === decodedId) || null
  const [selectedGoalTab, setSelectedGoalTab] = useState(preferences.goal || 'general_fitness')
  const [addedBanner, setAddedBanner] = useState(false)

  if (!exercise) {
    return (
      <FitnessLayout>
        <div className="rounded-3xl border border-clinical-white/14 bg-dark-surface p-8 text-center space-y-4">
          <AlertCircle className="mx-auto h-8 w-8 text-turmeric" />
          <h1 className="font-display text-2xl font-semibold text-clinical-white">
            {t('detail.notFoundTitle')}
          </h1>
          <p className="text-sm text-sage-mist">{t('detail.notFoundBody')}</p>
          <Link
            to="/fitness/library"
            className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-xs font-semibold text-forest-night"
          >
            {t('nav.library')}
          </Link>
        </div>
      </FitnessLayout>
    )
  }

  const visual = resolveVisual(exercise, { allow3D: true })
  const rule =
    PRESCRIPTION_RULES[selectedGoalTab]?.[preferences.experienceLevel || 'beginner'] ||
    PRESCRIPTION_RULES.general_fitness.beginner
  const guidance = exercise.formGuidance?.isSpecific
    ? exercise.formGuidance
    : PATTERN_FORM_GUIDANCE[exercise.movementPattern] || PATTERN_FORM_GUIDANCE.unknown
  const alternatives = getAlternativeExercises(exercise, catalogState.exercises)

  const handleAddToNextSession = () => {
    if (!activePlan) return
    const targetDay = activePlan.days.find((d) => !d.isRestDay && d.status !== 'completed')
    if (!targetDay) return
    const nextPlan = {
      ...activePlan,
      days: activePlan.days.map((d) =>
        d.id === targetDay.id
          ? {
              ...d,
              items: [
                ...d.items,
                {
                  id: `${exercise.id}__added`,
                  exerciseId: exercise.id,
                  exerciseName: exercise.name,
                  role: 'accessory',
                  sets: rule.sets,
                  reps: rule.reps,
                  holdSeconds: rule.holdSeconds,
                  restSeconds: rule.restSeconds,
                  rpe: rule.rpe,
                  tempo: rule.tempo,
                  difficulty: exercise.difficulty,
                  primaryMuscles: exercise.primaryMuscles,
                  alternativeIds: [],
                },
              ],
            }
          : d,
      ),
    }
    savePlan(nextPlan)
    setAddedBanner(true)
  }

  return (
    <FitnessLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/fitness/library"
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-clinical-white/18 px-4 py-1.5 text-xs font-medium text-clinical-white hover:border-lime hover:text-lime"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t('nav.library')}</span>
        </Link>

        {activePlan && (
          <button
            type="button"
            onClick={handleAddToNextSession}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full bg-lime px-4 py-1.5 text-xs font-semibold text-forest-night hover:bg-clinical-white"
          >
            <PlusCircle className="h-4 w-4" />
            <span>{addedBanner ? t('detail.addedToPlan') : t('detail.addToPlan')}</span>
          </button>
        )}
      </div>

      {/* Main Detail Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <VisualRenderer exercise={exercise} />
          <CreditsDisclosure exercise={exercise} visual={visual} />
        </div>

        <div className="space-y-5 lg:col-span-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="rounded-full bg-lime/15 border border-lime/40 px-2.5 py-0.5 text-lime">
                {exercise.source === 'local'
                  ? 'NutriCare'
                  : exercise.source === 'fedb'
                    ? 'free-exercise-db'
                    : 'wger'}
              </span>
              <span className="rounded-full bg-dark-surface border border-clinical-white/15 px-2.5 py-0.5 text-sage-mist">
                {visual.label}
              </span>
              {!exercise.isTranslatedToUiLanguage && (
                <span className="rounded-full bg-turmeric/15 px-2.5 py-0.5 text-turmeric">
                  {t('detail.shownInEnglish')}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-semibold text-clinical-white">
              {exercise.name}
            </h1>

            <div className="flex flex-wrap gap-2 pt-1 text-xs text-sage-mist">
              <span className="rounded-xl bg-dark-surface px-3 py-1.5 border border-clinical-white/12">
                {t('detail.difficulty')}: {t(`levels.${exercise.difficulty}`)} (
                {exercise.difficultySource === 'nutricare-assigned'
                  ? t('detail.nutricareAssigned')
                  : t('detail.sourceProvided')}
                )
              </span>
              <span className="rounded-xl bg-dark-surface px-3 py-1.5 border border-clinical-white/12">
                {exercise.equipment.map((e) => t(`equipment.${e}`, { defaultValue: e })).join(', ')}
              </span>
            </div>
          </div>

          {/* Primary & Secondary Muscles + Map */}
          <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-lime">
              {t('detail.targetMuscles')}
            </h2>
            <div className="mt-3">
              <MuscleBodyMap
                primaryMuscles={exercise.primaryMuscles}
                secondaryMuscles={exercise.secondaryMuscles}
                compact
              />
            </div>
          </div>

          {/* Suggested Prescription by Goal (NutriCare rule table) */}
          <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs uppercase tracking-wider text-lime">
                {t('detail.suggestedPrescription')}
              </span>
              <select
                aria-label={t('dashboard.objective')}
                value={selectedGoalTab}
                onChange={(e) => setSelectedGoalTab(e.target.value)}
                className="min-h-[36px] rounded-xl border border-clinical-white/20 bg-forest-night px-2.5 text-xs text-clinical-white"
              >
                {Object.keys(PRESCRIPTION_RULES).map((gk) => (
                  <option key={gk} value={gk}>
                    {t(`goals.${gk}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono text-xs">
              <div className="rounded-2xl bg-forest-night/70 p-3">
                <div className="text-[10px] text-sage-mist/70">{t('detail.setsReps')}</div>
                <div className="mt-1 font-bold text-clinical-white">
                  {rule.sets} × {rule.reps}
                </div>
              </div>
              <div className="rounded-2xl bg-forest-night/70 p-3">
                <div className="text-[10px] text-sage-mist/70">{t('units.rest')}</div>
                <div className="mt-1 font-bold text-lime">{rule.restSeconds}s</div>
              </div>
              <div className="rounded-2xl bg-forest-night/70 p-3">
                <div className="text-[10px] text-sage-mist/70">{t('detail.effort')}</div>
                <div className="mt-1 font-bold text-clinical-white">{rule.rpe}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step-by-Step Instructions + Form Guidance + Alternatives */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-clinical-white">
            {t('detail.instructionsTitle')}
          </h2>
          {exercise.instructions?.length > 0 ? (
            <ol className="space-y-2.5 text-sm leading-relaxed text-sage-mist list-decimal pl-5">
              {exercise.instructions.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-sage-mist/80">{t('detail.noInstructions')}</p>
          )}
        </section>

        <section className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-clinical-white">
              {t('detail.formGuidanceTitle')}
            </h2>
            {!exercise.formGuidance?.isSpecific && (
              <span className="rounded-full border border-clinical-white/15 px-2.5 py-0.5 font-mono text-[10px] text-sage-mist">
                {t('detail.generalPatternLabel')}
              </span>
            )}
          </div>
          <ul className="space-y-2 text-sm text-sage-mist list-disc pl-5">
            {guidance.cues?.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>
          {guidance.mistakes?.length > 0 && (
            <div className="pt-2 border-t border-clinical-white/10">
              <p className="font-mono text-[11px] uppercase text-turmeric">
                {t('detail.commonMistakes')}
              </p>
              <ul className="mt-1.5 space-y-1 text-xs text-sage-mist/85 list-disc pl-4">
                {guidance.mistakes.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex items-start gap-2 rounded-2xl bg-forest-night/70 p-3 text-xs text-sage-mist/90">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
            <span>{t('safety.stopIfPain')}</span>
          </div>
        </section>
      </div>

      {/* Alternatives */}
      {alternatives.sameMuscle.length > 0 && (
        <section className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-clinical-white">
            {t('detail.alternativesTitle')}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {alternatives.sameMuscle.map((alt) => (
              <Link
                key={alt.id}
                to={`/fitness/exercise/${encodeURIComponent(alt.id)}`}
                className="rounded-2xl border border-clinical-white/12 bg-forest-night/60 p-4 hover:border-lime transition-colors"
              >
                <div className="font-semibold text-sm text-clinical-white">{alt.name}</div>
                <div className="mt-1 font-mono text-[11px] text-sage-mist/80">
                  {t(`levels.${alt.difficulty}`)} ·{' '}
                  {alt.equipment.map((e) => t(`equipment.${e}`, { defaultValue: e })).join(', ')}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </FitnessLayout>
  )
}
