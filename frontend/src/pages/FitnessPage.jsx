import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Compass,
  Menu,
  ScanSearch,
  ShieldAlert,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Logo } from '../components/common/Logo'
import { ExerciseDetails } from '../components/fitness/ExerciseDetails'
import { ExerciseLibrary } from '../components/fitness/ExerciseLibrary'
import { ExercisePlanner } from '../components/fitness/ExercisePlanner'
import { ExerciseSwapModal } from '../components/fitness/ExerciseSwapModal'
import { FitnessDashboard } from '../components/fitness/FitnessDashboard'
import { FitnessProgress } from '../components/fitness/FitnessProgress'
import { GymTrainer } from '../components/fitness/GymTrainer'
import { RecoverySection } from '../components/fitness/RecoverySection'
import { WorkoutSession } from '../components/fitness/WorkoutSession'
import { LanguageSelector } from '../components/navigation/LanguageSelector'
import { EXERCISES } from '../data/exercisesData'
import { DAYS_OF_WEEK } from '../data/mealIngredients'
import { useGlobalUser } from '../hooks/useGlobalUser'
import {
  buildCustomWorkoutRoutine,
  estimateRoutineDurationMinutes,
  generateGymWeeklySchedule,
  getExerciseSubstitutions,
  isYouthFitnessSafeguardActive,
} from '../utils/fitnessPlannerUtils'

export function FitnessPage() {
  const { t } = useTranslation(['fitness', 'common'])
  const {
    globalUserProfile,
    fitnessPreferences,
    setFitnessPreferences,
    fitnessProgressOptIn,
    setFitnessProgressOptIn,
    workoutHistory,
    logCompletedWorkout,
    resetFitnessProgress,
    recommendationContext,
  } = useGlobalUser()

  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [savedRoutineMessage, setSavedRoutineMessage] = useState('')

  const validation = recommendationContext.profileValidation
  const youthSafeguard = isYouthFitnessSafeguardActive(validation)

  const [customRoutine, setCustomRoutine] = useState(() =>
    buildCustomWorkoutRoutine(EXERCISES, {
      category: 'All',
      fitnessPrefs: fitnessPreferences,
      profileValidation: validation,
      globalGoal: globalUserProfile.goal,
    }),
  )

  const [weeklySchedule, setWeeklySchedule] = useState(() =>
    generateGymWeeklySchedule(
      EXERCISES,
      fitnessPreferences,
      validation,
      globalUserProfile.goal,
    ),
  )

  const [detailExercise, setDetailExercise] = useState(null)
  const [swapContext, setSwapContext] = useState(null)
  const [sessionState, setSessionState] = useState(null) // { title, exercises }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const todayName =
    DAYS_OF_WEEK[(new Date().getDay() + 6) % 7] || DAYS_OF_WEEK[0]
  const todayPlan =
    weeklySchedule.find((d) => d.day === todayName) || weeklySchedule[0]

  const todayCompletedCount = workoutHistory.filter(
    (item) => new Date(item.completedAt).toDateString() === new Date().toDateString(),
  ).length

  const handleRebuildRoutine = (nextCategory = selectedCategory, nextPrefs = fitnessPreferences) => {
    const built = buildCustomWorkoutRoutine(EXERCISES, {
      category: nextCategory,
      fitnessPrefs: nextPrefs,
      profileValidation: validation,
      globalGoal: globalUserProfile.goal,
    })
    setCustomRoutine(built)
  }

  const handleRebuildSchedule = (nextPrefs = fitnessPreferences) => {
    const rebuilt = generateGymWeeklySchedule(
      EXERCISES,
      nextPrefs,
      validation,
      globalUserProfile.goal,
    )
    setWeeklySchedule(rebuilt)
  }

  const handleChangeDuration = (val) => {
    const updated = { ...fitnessPreferences, durationMinutes: val }
    setFitnessPreferences(updated)
    handleRebuildRoutine(selectedCategory, updated)
  }

  const handleChangeTrainingDays = (days) => {
    const updated = { ...fitnessPreferences, trainingDaysPerWeek: days }
    setFitnessPreferences(updated)
    handleRebuildSchedule(updated)
  }

  const handleToggleRestDay = (dayName) => {
    setWeeklySchedule((prev) =>
      prev.map((d) => {
        if (d.day !== dayName) return d
        const nextRest = !d.isRestOrRecovery
        return {
          ...d,
          isRestOrRecovery: nextRest,
          title: nextRest ? `${dayName} Active Recovery` : `${dayName} Balanced Training`,
          exercises: nextRest
            ? EXERCISES.filter((e) => e.category === 'Recovery' || e.category === 'Mobility').slice(0, 2)
            : buildCustomWorkoutRoutine(EXERCISES, {
                category: 'Full Body',
                fitnessPrefs: fitnessPreferences,
                profileValidation: validation,
                globalGoal: globalUserProfile.goal,
              }),
        }
      }),
    )
  }

  const handleOpenSwapModal = (exercise, contextLabel, meta = null) => {
    setSwapContext({
      originalExercise: exercise,
      contextLabel,
      meta,
    })
  }

  const substitutions = useMemo(() => {
    if (!swapContext?.originalExercise) return []
    return getExerciseSubstitutions(
      swapContext.originalExercise,
      EXERCISES,
      fitnessPreferences,
      validation,
    )
  }, [swapContext, fitnessPreferences, validation])

  const handleConfirmSwap = (replacement) => {
    if (!swapContext || !replacement) return
    const { meta, originalExercise } = swapContext

    if (meta?.type === 'schedule') {
      setWeeklySchedule((prev) =>
        prev.map((d) => {
          if (d.day !== meta.day) return d
          const nextEx = [...d.exercises]
          nextEx[meta.index] = replacement
          return {
            ...d,
            exercises: nextEx,
            estimatedMinutes: estimateRoutineDurationMinutes(nextEx),
          }
        }),
      )
    } else {
      setCustomRoutine((prev) => {
        const exists = prev.some((ex) => ex.id === originalExercise.id)
        if (!exists) return [...prev, replacement]
        return prev.map((ex) =>
          ex.id === originalExercise.id ? replacement : ex,
        )
      })
    }
    setSwapContext(null)
  }

  const handleStartSession = (title, exercisesList) => {
    if (!Array.isArray(exercisesList) || exercisesList.length === 0) return
    setSessionState({
      title,
      exercises: exercisesList,
    })
  }

  return (
    <div className="min-h-screen bg-paper text-forest-night">
      {/* Responsive Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-clinical-white/10 bg-forest-night/92 text-clinical-white backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/"
              aria-label="NutriCare Home"
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center rounded-full px-1"
            >
              <Logo darkSurface />
            </Link>

            <Link
              to="/"
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/14 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white/85 hover:border-lime/50 hover:text-lime transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('common:nav.backToHome')}</span>
              <span className="sm:hidden">{t('common:nav.home')}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector darkSurface />

            <Link
              to="/information-centre"
              className="nc-focus-ring-dark hidden xl:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{t('common:nav.infoCentre')}</span>
            </Link>

            <Link
              to="/body-signals"
              className="nc-focus-ring-dark hidden xl:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>{t('common:nav.bodySignals')}</span>
            </Link>

            <Link
              to="/label-lens"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <ScanSearch className="h-3.5 w-3.5" />
              <span>{t('common:nav.labelLens')}</span>
            </Link>

            <Link
              to="/diet-planner"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <UtensilsCrossed className="h-3.5 w-3.5" />
              <span>{t('common:nav.dietPlanner')}</span>
            </Link>

            <Link
              to="/dashboard"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>{t('common:nav.dashboard')}</span>
            </Link>

            <Link
              to="/journey"
              className="nc-focus-ring-dark hidden md:inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white transition-colors"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{t('common:nav.journey')}</span>
            </Link>

            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-full border border-clinical-white/18 text-clinical-white hover:border-lime/55 cursor-pointer"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-clinical-white/10 bg-dark-surface px-4 py-4 space-y-2">
            <Link to="/" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              Back to Home
            </Link>
            <Link to="/journey" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              My Health Journey
            </Link>
            <Link to="/diet-planner" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              Smart Diet Planner
            </Link>
            <Link to="/label-lens" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              Label Lens
            </Link>
            <Link to="/body-signals" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              Body Signals
            </Link>
            <Link to="/information-centre" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              {t('common:nav.infoCentre')}
            </Link>
            <Link to="/dashboard" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              {t('common:nav.dashboard')}
            </Link>
          </div>
        )}
      </header>

      <main>
        <FitnessDashboard
          weeklySchedule={weeklySchedule}
          todaySession={todayPlan}
          todayEstimatedMinutes={
            todayPlan?.estimatedMinutes || estimateRoutineDurationMinutes(customRoutine)
          }
          todayCompletedCount={todayCompletedCount}
          onStartTodayWorkout={() =>
            handleStartSession(
              todayPlan?.title || "Today's Workout",
              todayPlan?.exercises?.length ? todayPlan.exercises : customRoutine,
            )
          }
        />

        <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <ExercisePlanner
            routineName="Custom Smart Exercise Routine"
            routineExercises={customRoutine}
            savedRoutineMessage={savedRoutineMessage}
            onChangeDuration={handleChangeDuration}
            onRegenerateRoutine={() => handleRebuildRoutine(selectedCategory, fitnessPreferences)}
            onRemoveExercise={(id) =>
              setCustomRoutine((prev) => prev.filter((ex) => ex.id !== id))
            }
            onOpenSwapModal={(ex, ctx) => handleOpenSwapModal(ex, ctx)}
            onOpenDetails={(ex) => setDetailExercise(ex)}
            onSaveRoutine={() =>
              setSavedRoutineMessage(
                `Saved ${customRoutine.length} exercises (~${estimateRoutineDurationMinutes(
                  customRoutine,
                )} min) for this session.`,
              )
            }
            onStartWorkout={() =>
              handleStartSession("Today's Custom Routine", customRoutine)
            }
          />

          <ExerciseLibrary
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat)
              setSavedRoutineMessage('')
            }}
            routineIds={customRoutine.map((e) => e.id)}
            onAddExercise={(ex) => {
              setCustomRoutine((prev) =>
                prev.some((item) => item.id === ex.id) ? prev : [...prev, ex],
              )
            }}
            onReplaceWithModal={(ex) => handleOpenSwapModal(ex, 'Library')}
            onOpenDetails={(ex) => setDetailExercise(ex)}
          />

          <GymTrainer
            weeklySchedule={weeklySchedule}
            onChangeTrainingDays={handleChangeTrainingDays}
            onRegenerateSchedule={() => handleRebuildSchedule(fitnessPreferences)}
            onToggleRestDay={handleToggleRestDay}
            onOpenExerciseDetails={(ex) => setDetailExercise(ex)}
            onReplaceScheduleExercise={(day, index, ex) =>
              handleOpenSwapModal(ex, `${day} Gym Program`, {
                type: 'schedule',
                day,
                index,
              })
            }
            onStartDaySession={(dayPlan) =>
              handleStartSession(`${dayPlan.day} · ${dayPlan.title}`, dayPlan.exercises)
            }
          />

          <RecoverySection
            weeklySchedule={weeklySchedule}
            onOpenExerciseDetails={(ex) => setDetailExercise(ex)}
            onStartRecoveryFlow={(flowExercises) =>
              handleStartSession('Guided Mobility & Recovery Flow', flowExercises)
            }
          />

          <FitnessProgress
            workoutHistory={workoutHistory}
            progressOptIn={fitnessProgressOptIn}
            onToggleOptIn={setFitnessProgressOptIn}
            onResetProgress={resetFitnessProgress}
            trainingDaysTarget={fitnessPreferences.trainingDaysPerWeek}
          />

          {/* Safety & Educational Disclaimer */}
          <footer className="rounded-3xl border border-forest-night/14 bg-sage-mist/70 p-5 sm:p-6 flex items-start gap-3 text-xs leading-relaxed text-forest-night/80">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
            <div className="space-y-1">
              <p className="font-semibold text-forest-night">
                Exercise Safety &amp; Educational Guidance Notice
              </p>
              <p>
                NutriCare movement plans are educational references informed by WHO Physical Activity Guidelines and ACSM/ACE exercise technique principles. They do not diagnose injuries or prescribe medical rehabilitation. Stop immediately if you experience sharp pain, chest discomfort, or dizziness, and seek professional medical guidance before starting new training if managing injuries, cardiovascular conditions, pregnancy, or chronic illness.
              </p>
            </div>
          </footer>
        </div>
      </main>

      <ExerciseDetails
        exercise={detailExercise}
        onClose={() => setDetailExercise(null)}
      />

      <ExerciseSwapModal
        key={swapContext ? `${swapContext.contextLabel}-${swapContext.originalExercise.id}` : 'closed'}
        swapContext={swapContext}
        substitutions={substitutions}
        onConfirmSwap={handleConfirmSwap}
        onClose={() => setSwapContext(null)}
      />

      <WorkoutSession
        key={sessionState ? `${sessionState.title}-${sessionState.exercises.length}` : 'idle'}
        isOpen={Boolean(sessionState)}
        sessionTitle={sessionState?.title || ''}
        routineExercises={sessionState?.exercises || []}
        weightKg={validation.canCalculate ? validation.normalized.weightKg : null}
        isUnderAge={youthSafeguard}
        progressOptIn={fitnessProgressOptIn}
        onEnableOptInSave={(summaryItem) => {
          setFitnessProgressOptIn(true)
          logCompletedWorkout(summaryItem)
        }}
        onWorkoutFinished={(summaryItem) => {
          logCompletedWorkout(summaryItem)
        }}
        onClose={() => setSessionState(null)}
      />
    </div>
  )
}
