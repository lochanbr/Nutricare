import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useGlobalUser } from '../hooks/useGlobalUser'
import { useHealthJourney } from '../hooks/useHealthJourney'
import { buildSnapshotCatalog, loadExerciseCatalog } from '../services/fitness/exerciseRepository'
import {
  clearAllFitnessStorage,
  exportFitnessDataJson,
  loadActivePlan,
  loadDetailedWorkoutLogs,
  loadFitnessPreferences,
  loadSafetyAcknowledgement,
  loadSessionDraft,
  saveActivePlan,
  saveDetailedWorkoutLogs,
  saveFitnessPreferences,
  saveSafetyAcknowledgement,
  saveSessionDraft as persistSessionDraft,
} from '../utils/fitness/fitnessStorage'
import { generateWeeklyPlan } from '../utils/fitness/workoutGenerator'

const FitnessContext = createContext(null)

const DEFAULT_PREFS = {
  goal: 'general_fitness',
  experienceLevel: 'beginner',
  environment: 'home',
  equipment: ['no_equipment', 'exercise_mat'],
  sessionDurationMinutes: 30,
  daysPerWeek: 3,
  preferredWeekdays: ['mon', 'wed', 'fri'],
  intensityPreference: 'moderate',
  targetMuscleGroups: [],
  dislikedIds: [],
  recentlyInactive: false,
  healthFlags: {
    injuries: [],
    pregnancyPostpartum: false,
    medicalConditions: false,
  },
}

export function FitnessProvider({ children }) {
  const { language } = useHealthJourney()
  const {
    globalUserProfile,
    workoutHistory,
    logCompletedWorkout,
    resetFitnessProgress,
    measurementPreferences,
  } = useGlobalUser()

  const [catalogState, setCatalogState] = useState(() => ({
    exercises: buildSnapshotCatalog(language),
    loading: true,
    mode: 'snapshot',
    modeReason: '',
    error: null,
    totalRemoteWgerCount: 0,
  }))

  const [preferences, setPreferencesState] = useState(() => {
    const saved = loadFitnessPreferences(null)
    if (saved) return saved
    const mappedGoal =
      globalUserProfile?.goal === 'lose'
        ? 'weight_management'
        : globalUserProfile?.goal === 'gain'
          ? 'muscle'
          : 'general_fitness'
    return { ...DEFAULT_PREFS, goal: mappedGoal }
  })

  const [activePlan, setActivePlanState] = useState(() => loadActivePlan())
  const [detailedLogs, setDetailedLogsState] = useState(() =>
    loadDetailedWorkoutLogs(workoutHistory),
  )
  const [sessionDraft, setSessionDraftState] = useState(() => loadSessionDraft())
  const [safetyAccepted, setSafetyAcceptedState] = useState(() => loadSafetyAcknowledgement())

  const abortRef = useRef(null)

  const refreshCatalog = useCallback(
    async (forceRefresh = false) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      setCatalogState((prev) => ({ ...prev, loading: true }))
      try {
        const result = await loadExerciseCatalog({
          uiLanguage: language,
          signal: controller.signal,
          forceRefresh,
        })
        if (!controller.signal.aborted) {
          setCatalogState({
            exercises: result.exercises,
            loading: false,
            mode: result.mode,
            modeReason: result.modeReason,
            error: result.error,
            totalRemoteWgerCount: result.totalRemoteWgerCount,
          })
        }
      } catch (err) {
        if (err?.type !== 'aborted' && !controller.signal.aborted) {
          setCatalogState((prev) => ({
            ...prev,
            loading: false,
            error: err,
          }))
        }
      }
    },
    [language],
  )

  useEffect(() => {
    const timer = window.setTimeout(() => {
      refreshCatalog(false)
    }, 0)
    return () => {
      window.clearTimeout(timer)
      abortRef.current?.abort()
    }
  }, [refreshCatalog])

  const updatePreferences = useCallback((patch) => {
    setPreferencesState((prev) => {
      const next = { ...prev, ...patch }
      saveFitnessPreferences(next)
      return next
    })
  }, [])

  const savePlan = useCallback((plan) => {
    setActivePlanState(plan)
    saveActivePlan(plan)
  }, [])

  const generateAndPreviewPlan = useCallback(
    (customPrefs = preferences, seed = String(Date.now())) =>
      generateWeeklyPlan({
        exercises: catalogState.exercises,
        globalProfile: globalUserProfile,
        fitnessPreferences: customPrefs,
        seed,
      }),
    [catalogState.exercises, globalUserProfile, preferences],
  )

  const saveSessionDraft = useCallback((draft) => {
    setSessionDraftState(draft)
    persistSessionDraft(draft)
  }, [])

  const completeSessionLog = useCallback(
    (entry) => {
      if (!entry) return
      setDetailedLogsState((prev) => {
        const next = [entry, ...prev].slice(0, 100)
        saveDetailedWorkoutLogs(next)
        return next
      })

      // Sync lightweight backward-compatible summary into GlobalUserContext for /dashboard
      logCompletedWorkout({
        id: entry.id,
        title: entry.title,
        completedAt: entry.completedAt,
        durationMinutes: entry.durationMinutes,
        completedExercisesCount: entry.completedExercisesCount,
        completedSetsCount: entry.completedSetsCount,
        totalSets: entry.totalSets,
        completionPct: entry.completionPct,
      })

      // Update weekly plan day status cleanly if workout matches a weekday plan
      if (entry.planDayId) {
        setActivePlanState((prevPlan) => {
          if (!prevPlan) return prevPlan
          const nextPlan = {
            ...prevPlan,
            days: prevPlan.days.map((d) =>
              d.id === entry.planDayId
                ? { ...d, status: entry.partial ? 'partial' : 'completed' }
                : d,
            ),
          }
          saveActivePlan(nextPlan)
          return nextPlan
        })
      }

      saveSessionDraft(null)
    },
    [logCompletedWorkout, saveSessionDraft],
  )

  const acceptSafetyAck = useCallback(() => {
    setSafetyAcceptedState(true)
    saveSafetyAcknowledgement(true)
  }, [])

  const resetAllFitnessData = useCallback(() => {
    clearAllFitnessStorage()
    resetFitnessProgress()
    setPreferencesState(DEFAULT_PREFS)
    setActivePlanState(null)
    setDetailedLogsState([])
    setSessionDraftState(null)
    setSafetyAcceptedState(false)
  }, [resetFitnessProgress])

  const exportJson = useCallback(
    () =>
      exportFitnessDataJson({
        preferences,
        activePlan,
        logs: detailedLogs,
      }),
    [preferences, activePlan, detailedLogs],
  )

  const value = useMemo(
    () => ({
      catalogState,
      refreshCatalog,
      globalUserProfile,
      measurementPreferences,
      preferences,
      updatePreferences,
      activePlan,
      savePlan,
      generateAndPreviewPlan,
      detailedLogs,
      sessionDraft,
      saveSessionDraft,
      completeSessionLog,
      safetyAccepted,
      acceptSafetyAck,
      resetAllFitnessData,
      exportJson,
    }),
    [
      catalogState,
      refreshCatalog,
      globalUserProfile,
      measurementPreferences,
      preferences,
      updatePreferences,
      activePlan,
      savePlan,
      generateAndPreviewPlan,
      detailedLogs,
      sessionDraft,
      saveSessionDraft,
      completeSessionLog,
      safetyAccepted,
      acceptSafetyAck,
      resetAllFitnessData,
      exportJson,
    ],
  )

  return <FitnessContext.Provider value={value}>{children}</FitnessContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFitness() {
  const ctx = useContext(FitnessContext)
  if (!ctx) throw new Error('useFitness must be used inside <FitnessProvider>')
  return ctx
}
