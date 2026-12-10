import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  Check,
  ChevronDown,
  Lock,
  Pause,
  Play,
  SkipForward,
  Unlock,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FitnessLayout } from '../../components/fitness/FitnessLayout'
import { RestTimer } from '../../components/fitness/RestTimer'
import { VisualRenderer } from '../../components/fitness/VisualRenderer'
import { useFitness } from '../../context/FitnessContext'
import { formatHealthNumber } from '../../i18n/localeFormatting'

export function WorkoutSessionPage() {
  const { workoutId } = useParams()
  const { t, i18n } = useTranslation('fitness')
  const navigate = useNavigate()
  const {
    catalogState,
    activePlan,
    sessionDraft,
    saveSessionDraft,
    completeSessionLog,
    measurementPreferences,
  } = useFitness()

  const decodedWorkoutId = workoutId ? decodeURIComponent(workoutId) : ''
  const planDay = activePlan?.days?.find((d) => d.id === decodedWorkoutId) || null

  const initialItems = useMemo(() => {
    if (sessionDraft?.workoutId === decodedWorkoutId && sessionDraft.items?.length) {
      return sessionDraft.items
    }
    if (planDay?.items?.length) return planDay.items
    return catalogState.exercises.slice(0, 4).map((ex, i) => ({
      id: `${ex.id}__quick-${i}`,
      exerciseId: ex.id,
      exerciseName: ex.name,
      role: i === 0 ? 'warmup' : 'main',
      sets: 2,
      reps: '10–12 reps',
      restSeconds: 45,
      primaryMuscles: ex.primaryMuscles,
      alternativeIds: [],
    }))
  }, [sessionDraft, decodedWorkoutId, planDay, catalogState.exercises])

  const [items, setItems] = useState(initialItems)
  const [currentIdx, setCurrentIdx] = useState(
    sessionDraft?.workoutId === decodedWorkoutId ? sessionDraft.currentIdx || 0 : 0,
  )
  const [completedSetsByItem, setCompletedSetsByItem] = useState(
    () =>
      (sessionDraft?.workoutId === decodedWorkoutId && sessionDraft.completedSetsByItem) || {},
  )
  const [skippedIds, setSkippedIds] = useState(
    () => (sessionDraft?.workoutId === decodedWorkoutId && sessionDraft.skippedIds) || [],
  )
  const [setWeightsReps, setSetWeightsReps] = useState({}) // optional light log per item
  const [resting, setResting] = useState(false)
  const [pausedSession, setPausedSession] = useState(false)
  const [showInstructions, setShowInstructions] = useState(false)
  const [wakeLockActive, setWakeLockActive] = useState(false)
  const [confirmExitOpen, setConfirmExitOpen] = useState(false)
  const [swapOpen, setSwapOpen] = useState(false)
  const [summaryData, setSummaryData] = useState(null)
  const [effortFeedback, setEffortFeedback] = useState('just_right')

  const [startedAt] = useState(() =>
    sessionDraft?.workoutId === decodedWorkoutId && sessionDraft.startedAt
      ? sessionDraft.startedAt
      : Date.now(),
  )
  const wakeSentinelRef = useRef(null)

  const exerciseMap = useMemo(
    () => new Map(catalogState.exercises.map((e) => [e.id, e])),
    [catalogState.exercises],
  )

  const currentItem = items[currentIdx] || items[0]
  const currentExercise = currentItem ? exerciseMap.get(currentItem.exerciseId) : null
  const completedSets = completedSetsByItem[currentItem?.id] || 0
  const totalSets = Number(currentItem?.sets || 2)
  const weightUnit = measurementPreferences?.system === 'imperial' ? 'lbs' : 'kg'

  // Continuous draft persistence so refresh/tab close recovers progress
  useEffect(() => {
    if (summaryData) return
    saveSessionDraft({
      workoutId: decodedWorkoutId,
      title: planDay ? t(`focus.${planDay.focus}`) : t('session.activeTitle'),
      items,
      currentIdx,
      completedSetsByItem,
      skippedIds,
      startedAt,
    })
  }, [
    decodedWorkoutId,
    planDay,
    items,
    currentIdx,
    completedSetsByItem,
    skippedIds,
    startedAt,
    summaryData,
    saveSessionDraft,
    t,
  ])

  // Screen Wake Lock progressive enhancement
  const toggleWakeLock = async () => {
    if (!('wakeLock' in navigator)) return
    if (wakeLockActive) {
      await wakeSentinelRef.current?.release?.().catch(() => {})
      wakeSentinelRef.current = null
      setWakeLockActive(false)
      return
    }
    try {
      wakeSentinelRef.current = await navigator.wakeLock.request('screen')
      setWakeLockActive(true)
    } catch {
      setWakeLockActive(false)
    }
  }

  useEffect(() => {
    return () => {
      wakeSentinelRef.current?.release?.().catch(() => {})
    }
  }, [])

  const handleCompleteSet = () => {
    if (!currentItem) return
    const nextCount = Math.min(totalSets, completedSets + 1)
    setCompletedSetsByItem((prev) => ({ ...prev, [currentItem.id]: nextCount }))

    if (nextCount < totalSets && currentItem.restSeconds > 0) {
      setResting(true)
    } else if (currentIdx < items.length - 1) {
      setResting(currentItem.restSeconds > 0)
      setCurrentIdx((idx) => Math.min(items.length - 1, idx + 1))
    }
  }

  const handleSkipExercise = () => {
    if (!currentItem) return
    setSkippedIds((prev) => (prev.includes(currentItem.id) ? prev : [...prev, currentItem.id]))
    setResting(false)
    if (currentIdx < items.length - 1) {
      setCurrentIdx((idx) => idx + 1)
    }
  }

  const handleMakeEasier = () => {
    if (!currentItem) return
    setItems((prev) =>
      prev.map((it, idx) =>
        idx === currentIdx
          ? { ...it, sets: Math.max(1, Number(it.sets || 2) - 1) }
          : it,
      ),
    )
  }

  const handleFinishWorkout = (partial = false) => {
    const durationMinutes = Math.max(1, Math.round((Date.now() - startedAt) / 60000))
    const totalPrescribedSets = items.reduce((s, it) => s + Number(it.sets || 1), 0)
    const doneSets = items.reduce((s, it) => s + Number(completedSetsByItem[it.id] || 0), 0)
    const doneExercises = items.filter(
      (it) => Number(completedSetsByItem[it.id] || 0) > 0 && !skippedIds.includes(it.id),
    ).length
    const pct = totalPrescribedSets > 0 ? Math.round((doneSets / totalPrescribedSets) * 100) : 0

    const entry = {
      id: `wo-${Date.now()}`,
      planDayId: planDay?.id || null,
      title: planDay ? t(`focus.${planDay.focus}`) : t('session.activeTitle'),
      completedAt: new Date().toISOString(),
      durationMinutes,
      completedExercisesCount: doneExercises,
      completedSetsCount: doneSets,
      totalSets: totalPrescribedSets,
      skippedCount: skippedIds.length,
      completionPct: pct,
      partial,
      effortFeedback,
      setLogs: Object.entries(setWeightsReps).map(([itemId, val]) => ({
        itemId,
        ...val,
      })),
    }

    completeSessionLog(entry)
    setSummaryData(entry)
  }

  if (summaryData) {
    return (
      <FitnessLayout hideChrome>
        <div className="mx-auto max-w-2xl px-4 py-10 space-y-6">
          <div className="rounded-3xl border border-lime/40 bg-dark-surface p-6 sm:p-8 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 font-mono text-xs font-bold text-forest-night">
              <Check className="h-4 w-4" />
              <span>
                {summaryData.partial ? t('session.partialComplete') : t('session.completeHeading')}
              </span>
            </span>

            <h1 className="font-display text-3xl font-semibold text-clinical-white">
              {summaryData.title}
            </h1>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 font-mono text-xs">
              <div className="rounded-2xl bg-forest-night p-4">
                <div className="text-sage-mist/70">{t('session.duration')}</div>
                <div className="mt-1 text-xl font-bold text-lime">
                  {formatHealthNumber(summaryData.durationMinutes, { lang: i18n.language })}{' '}
                  {t('units.min')}
                </div>
              </div>
              <div className="rounded-2xl bg-forest-night p-4">
                <div className="text-sage-mist/70">{t('session.setsDone')}</div>
                <div className="mt-1 text-xl font-bold text-clinical-white">
                  {summaryData.completedSetsCount}/{summaryData.totalSets}
                </div>
              </div>
              <div className="rounded-2xl bg-forest-night p-4">
                <div className="text-sage-mist/70">{t('session.skipped')}</div>
                <div className="mt-1 text-xl font-bold text-turmeric">
                  {summaryData.skippedCount}
                </div>
              </div>
              <div className="rounded-2xl bg-forest-night p-4">
                <div className="text-sage-mist/70">{t('session.completion')}</div>
                <div className="mt-1 text-xl font-bold text-lime">{summaryData.completionPct}%</div>
              </div>
            </div>

            {/* Effort feedback prompt feeding progressive overload */}
            <div className="space-y-2 border-t border-clinical-white/10 pt-4">
              <p className="text-xs font-medium text-sage-mist">{t('session.effortQuestion')}</p>
              <div className="flex flex-wrap gap-2">
                {['too_easy', 'just_right', 'too_hard'].map((eff) => (
                  <button
                    key={eff}
                    type="button"
                    onClick={() => setEffortFeedback(eff)}
                    className={`min-h-[40px] cursor-pointer rounded-full border px-4 text-xs font-semibold ${
                      effortFeedback === eff
                        ? 'border-lime bg-lime text-forest-night'
                        : 'border-clinical-white/20 text-clinical-white'
                    }`}
                  >
                    {t(`session.effort_${eff}`)}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-sage-mist/80">{t('session.cooldownReminder')}</p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/fitness')}
                className="min-h-[46px] flex-1 cursor-pointer rounded-full bg-lime px-6 py-2.5 text-sm font-semibold text-forest-night hover:bg-clinical-white"
              >
                {t('session.returnHub')}
              </button>
              <Link
                to="/fitness/progress"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-clinical-white/20 px-5 py-2.5 text-sm font-semibold text-clinical-white hover:border-lime"
              >
                {t('nav.progress')}
              </Link>
            </div>
          </div>
        </div>
      </FitnessLayout>
    )
  }

  return (
    <FitnessLayout hideChrome>
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col justify-between px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4">
        {/* Top Focus Bar */}
        <header className="flex items-center justify-between gap-2 pb-4 border-b border-clinical-white/10">
          <button
            type="button"
            onClick={() => setConfirmExitOpen(true)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-clinical-white/20 px-4 text-xs font-semibold text-clinical-white hover:border-chilli"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t('session.endEarly')}</span>
          </button>

          <span className="font-mono text-xs text-lime">
            {currentIdx + 1} / {items.length}
          </span>

          {'wakeLock' in navigator && (
            <button
              type="button"
              onClick={toggleWakeLock}
              aria-pressed={wakeLockActive}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-full border px-3 text-[11px] font-mono ${
                wakeLockActive
                  ? 'border-lime bg-lime/15 text-lime'
                  : 'border-clinical-white/18 text-sage-mist'
              }`}
            >
              {wakeLockActive ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              <span>{t('session.wakeLock')}</span>
            </button>
          )}
        </header>

        {/* Active Exercise Body */}
        <div className="my-4 flex-1 space-y-5">
          {resting ? (
            <RestTimer
              initialSeconds={currentItem?.restSeconds || 45}
              onComplete={() => setResting(false)}
              onSkip={() => setResting(false)}
            />
          ) : (
            currentExercise && <VisualRenderer exercise={currentExercise} />
          )}

          <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="font-mono text-xs uppercase text-lime">
                  {t('session.setCounter', {
                    current: Math.min(completedSets + 1, totalSets),
                    total: totalSets,
                  })}{' '}
                  · {currentItem?.reps}
                </span>
                <h1 className="mt-1 font-display text-2xl font-semibold text-clinical-white">
                  {currentItem?.exerciseName}
                </h1>
              </div>

              <div className="flex flex-wrap gap-2">
                {currentItem?.alternativeIds?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSwapOpen(true)}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full border border-clinical-white/20 px-3 py-1 text-xs text-clinical-white hover:border-lime hover:text-lime"
                  >
                    <ArrowRightLeft className="h-3.5 w-3.5" />
                    <span>{t('plan.swap')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleMakeEasier}
                  className="min-h-[38px] cursor-pointer rounded-full border border-clinical-white/20 px-3 py-1 text-xs text-sage-mist hover:border-lime hover:text-lime"
                >
                  {t('trainer.makeEasier')}
                </button>
              </div>
            </div>

            {/* Optional Light Reps / Weight input */}
            {currentItem?.role !== 'warmup' && currentItem?.role !== 'cooldown' && (
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min="1"
                  placeholder={`${t('session.actualReps')} (${currentItem?.reps})`}
                  value={setWeightsReps[currentItem?.id]?.reps || ''}
                  onChange={(e) =>
                    setSetWeightsReps((prev) => ({
                      ...prev,
                      [currentItem.id]: { ...prev[currentItem.id], reps: e.target.value },
                    }))
                  }
                  className="min-h-[42px] rounded-xl border border-clinical-white/18 bg-forest-night px-3 font-mono text-xs text-clinical-white"
                />
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder={`${t('session.weightOptional')} (${weightUnit})`}
                  value={setWeightsReps[currentItem?.id]?.weight || ''}
                  onChange={(e) =>
                    setSetWeightsReps((prev) => ({
                      ...prev,
                      [currentItem.id]: {
                        ...prev[currentItem.id],
                        weight: e.target.value,
                        unit: weightUnit,
                      },
                    }))
                  }
                  className="min-h-[42px] rounded-xl border border-clinical-white/18 bg-forest-night px-3 font-mono text-xs text-clinical-white"
                />
              </div>
            )}

            {/* Collapsible How-To */}
            <button
              type="button"
              onClick={() => setShowInstructions((v) => !v)}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-between border-t border-clinical-white/10 pt-3 text-xs font-medium text-sage-mist hover:text-lime"
            >
              <span>{t('session.howTo')}</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${showInstructions ? 'rotate-180' : ''}`} />
            </button>
            {showInstructions && currentExercise && (
              <ol className="space-y-1.5 text-xs leading-relaxed text-sage-mist/90 list-decimal pl-4">
                {currentExercise.instructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            )}
          </div>
        </div>

        {/* One-Handed Reach Primary Controls */}
        <footer className="space-y-3 pt-2">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => {
                setResting(false)
                setCurrentIdx((i) => Math.max(0, i - 1))
              }}
              className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-1 rounded-2xl border border-clinical-white/20 bg-dark-surface text-xs font-semibold text-clinical-white disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t('session.previous')}</span>
            </button>

            <button
              type="button"
              onClick={() => setPausedSession((p) => !p)}
              className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-1 rounded-2xl border border-clinical-white/20 bg-dark-surface text-xs font-semibold text-clinical-white"
            >
              {pausedSession ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              <span>{pausedSession ? t('session.resume') : t('session.pause')}</span>
            </button>

            <button
              type="button"
              onClick={handleSkipExercise}
              className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-1 rounded-2xl border border-clinical-white/20 bg-dark-surface text-xs font-semibold text-turmeric"
            >
              <SkipForward className="h-4 w-4" />
              <span>{t('session.skipExercise')}</span>
            </button>
          </div>

          <div className="flex gap-2">
            {currentIdx === items.length - 1 && completedSets >= totalSets ? (
              <button
                type="button"
                onClick={() => handleFinishWorkout(false)}
                className="inline-flex min-h-[54px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-lime text-base font-bold text-forest-night hover:bg-clinical-white"
              >
                <Check className="h-5 w-5" />
                <span>{t('session.finish')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCompleteSet}
                className="inline-flex min-h-[54px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-lime text-base font-bold text-forest-night hover:bg-clinical-white"
              >
                <Check className="h-5 w-5" />
                <span>{t('session.completeSet')}</span>
              </button>
            )}

            {currentIdx < items.length - 1 && (
              <button
                type="button"
                onClick={() => {
                  setResting(false)
                  setCurrentIdx((i) => Math.min(items.length - 1, i + 1))
                }}
                aria-label={t('session.next')}
                className="inline-flex min-h-[54px] w-14 cursor-pointer items-center justify-center rounded-2xl border border-clinical-white/20 bg-dark-surface text-clinical-white hover:border-lime"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </footer>
      </div>

      {/* Swap Modal mid-session */}
      {swapOpen && currentItem && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-night/80 p-4">
          <div className="w-full max-w-md rounded-3xl border border-clinical-white/15 bg-dark-surface p-6 text-clinical-white space-y-4">
            <h2 className="font-display text-xl font-semibold">
              {t('plan.swapModalTitle')}: {currentItem.exerciseName}
            </h2>
            <ul className="space-y-2 max-h-64 overflow-y-auto">
              {(currentItem.alternativeIds || [])
                .map((id) => exerciseMap.get(id))
                .filter(Boolean)
                .map((alt) => (
                  <li key={alt.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setItems((prev) =>
                          prev.map((it, idx) =>
                            idx === currentIdx
                              ? { ...it, exerciseId: alt.id, exerciseName: alt.name, primaryMuscles: alt.primaryMuscles }
                              : it,
                          ),
                        )
                        setSwapOpen(false)
                      }}
                      className="flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-2xl border border-clinical-white/15 bg-forest-night/70 px-4 py-2.5 text-left text-sm hover:border-lime"
                    >
                      <span>{alt.name}</span>
                      <span className="font-mono text-xs text-lime">{t('actions.select')}</span>
                    </button>
                  </li>
                ))}
            </ul>
            <button
              type="button"
              onClick={() => setSwapOpen(false)}
              className="min-h-[44px] w-full cursor-pointer rounded-full border border-clinical-white/20 text-xs text-clinical-white"
            >
              {t('actions.cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Accidental Exit Guard */}
      {confirmExitOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-night/80 p-4">
          <div className="w-full max-w-sm rounded-3xl border border-clinical-white/15 bg-dark-surface p-6 text-clinical-white space-y-4">
            <h2 className="font-display text-xl font-semibold">{t('session.exitGuardTitle')}</h2>
            <p className="text-xs text-sage-mist">{t('session.exitGuardBody')}</p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleFinishWorkout(true)}
                className="min-h-[44px] cursor-pointer rounded-full bg-turmeric px-4 text-xs font-bold text-forest-night"
              >
                {t('session.savePartialAndExit')}
              </button>
              <button
                type="button"
                onClick={() => {
                  saveSessionDraft(null)
                  navigate('/fitness')
                }}
                className="min-h-[44px] cursor-pointer rounded-full border border-chilli/50 px-4 text-xs font-semibold text-chilli"
              >
                {t('session.discardSession')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmExitOpen(false)}
                className="min-h-[44px] cursor-pointer rounded-full border border-clinical-white/20 px-4 text-xs text-clinical-white"
              >
                {t('actions.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </FitnessLayout>
  )
}
