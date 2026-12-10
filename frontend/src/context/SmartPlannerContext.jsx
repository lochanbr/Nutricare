import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  clearInMemoryPlannerSession,
  getInMemoryPlannerSession,
  setInMemoryPlannerSession,
  SmartPlannerContext,
} from './smartPlannerStore'
import { DAYS_OF_WEEK } from '../data/mealIngredients'
import { useGlobalUser } from '../hooks/useGlobalUser'
import { mergeUsdaFoodIntoGroceryList } from '../utils/usdaDietIntegration'
import { getLocalDateKey } from '../utils/dashboardAnalytics'
import { evaluateRecipeHardEligibility } from '../services/planner/allergenDerivation'
import { consolidateWeeklyGroceryList } from '../services/planner/groceryConsolidator'
import {
  clearPlannerStorageOnly,
  DEFAULT_GROCERY_STATE,
  DEFAULT_PLANNER_SETTINGS,
  migrateLegacyPlannerState,
  persistPlannerState,
  rehydratePlanFromStorage,
} from '../services/planner/planPersistence'
import {
  DeterministicPlanGenerator,
  getLocalWeekStartDate,
  recomputePlanSummaries,
  regenerateSingleDay,
} from '../services/planner/planningEngine'
import {
  ensureRecipeRepositoryReady,
  getAllUnifiedRecipes,
  getUnifiedRecipeById,
} from '../services/planner/recipeRepository'
import {
  applySlotReplacement,
  updateSlotPortionMultiplier,
} from '../services/planner/replacementEngine'
import { computePlannerNutritionTargets } from '../services/planner/targetAdapter'

function computeFingerprint(globalUserProfile, regionalFoodPreferences, settings) {
  return JSON.stringify({
    goal: globalUserProfile.goal,
    age: globalUserProfile.age,
    weightKg: globalUserProfile.weightKg,
    heightCm: globalUserProfile.heightCm,
    activityLevel: globalUserProfile.activityLevel,
    countryCode: globalUserProfile.countryCode,
    stateRegion: globalUserProfile.stateRegion,
    foodPreference: regionalFoodPreferences.foodPreference,
    restrictions: regionalFoodPreferences.restrictions,
    intolerances: regionalFoodPreferences.intolerances,
    customAllergies: regionalFoodPreferences.customAllergies,
    religiousRestrictions: regionalFoodPreferences.religiousRestrictions,
    mealPreference: regionalFoodPreferences.mealPreference,
    customCuisines: regionalFoodPreferences.customCuisines,
    mealsPerDay: regionalFoodPreferences.mealsPerDay,
    cookingTime: regionalFoodPreferences.cookingTime,
    maxPrepMinutes: settings.maxPrepMinutes,
    dislikedIngredients: settings.dislikedIngredients,
    preferredCuisines: settings.preferredCuisines,
    avoidedCuisines: settings.avoidedCuisines,
    cuisineMix: settings.cuisineMix,
    allowRepeatsOptIn: settings.allowRepeatsOptIn,
    allowUnknownAllergens: settings.allowUnknownAllergens,
    cautionFlags: settings.cautionFlags,
  })
}

export function SmartPlannerProvider({ children }) {
  const {
    globalUserProfile,
    regionalFoodPreferences,
    recommendationContext,
    measurementPreferences,
    rememberOnDevice,
    toggleCompletedMealLog,
    addUsdaFoodLogEntry,
  } = useGlobalUser()

  const [initialBoot] = useState(() => migrateLegacyPlannerState())
  const [sessionBoot] = useState(() => getInMemoryPlannerSession())

  const [recipesReady, setRecipesReady] = useState(false)
  const [recipesError, setRecipesError] = useState('')
  const [recipes, setRecipes] = useState([])

  const [plannerSettings, setPlannerSettings] = useState(
    () => sessionBoot?.settings || initialBoot.settings,
  )
  const [groceryState, setGroceryState] = useState(
    () => sessionBoot?.groceryState || initialBoot.groceryState,
  )
  const [plan, setPlan] = useState(() => sessionBoot?.plan || null)
  const [diagnostics, setDiagnostics] = useState(() => sessionBoot?.diagnostics || null)
  const [previousPlanSnapshot, setPreviousPlanSnapshot] = useState(null)
  const [lastSwapMessage, setLastSwapMessage] = useState('')
  const [activeDay, setActiveDay] = useState(() => sessionBoot?.activeDay || DAYS_OF_WEEK[0])
  const [planGenerationFingerprint, setPlanGenerationFingerprint] = useState(
    () => sessionBoot?.planGenerationFingerprint || '',
  )
  const [settingsOpen, setSettingsOpen] = useState(false)

  const targets = useMemo(
    () =>
      computePlannerNutritionTargets({
        globalUserProfile,
        recommendationContext,
        plannerSettings,
        mealsPerDay: regionalFoodPreferences.mealsPerDay,
      }),
    [globalUserProfile, recommendationContext, plannerSettings, regionalFoodPreferences.mealsPerDay],
  )

  const currentFingerprint = useMemo(
    () => computeFingerprint(globalUserProfile, regionalFoodPreferences, plannerSettings),
    [globalUserProfile, regionalFoodPreferences, plannerSettings],
  )

  const loadRecipes = useCallback(async () => {
    setRecipesError('')
    try {
      await ensureRecipeRepositoryReady()
      const list = getAllUnifiedRecipes()
      setRecipes(list)
      setRecipesReady(true)

      if (initialBoot.storedPlanRaw && !plan) {
        const hydrated = rehydratePlanFromStorage(
          initialBoot.storedPlanRaw,
          getUnifiedRecipeById,
          recomputePlanSummaries,
          targets,
        )
        if (hydrated) {
          setPlan(hydrated)
          setPlanGenerationFingerprint(currentFingerprint)
        }
      }
    } catch (err) {
      setRecipesError(err?.message || 'Could not initialize recipe nutrition catalog.')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    let active = true
    ensureRecipeRepositoryReady()
      .then(() => {
        if (!active) return
        const list = getAllUnifiedRecipes()
        setRecipes(list)
        setRecipesReady(true)
        if (!sessionBoot?.plan && initialBoot.storedPlanRaw) {
          const hydrated = rehydratePlanFromStorage(
            initialBoot.storedPlanRaw,
            getUnifiedRecipeById,
            recomputePlanSummaries,
            targets,
          )
          if (hydrated) {
            setPlan(hydrated)
            setPlanGenerationFingerprint(currentFingerprint)
          }
        }
      })
      .catch((err) => {
        if (!active) return
        setRecipesError(err?.message || 'Could not initialize recipe nutrition catalog.')
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Mirror SPA session state in memory + persist on device ONLY when consented
  useEffect(() => {
    setInMemoryPlannerSession({
      plan,
      diagnostics,
      settings: plannerSettings,
      groceryState,
      activeDay,
      planGenerationFingerprint,
    })
    persistPlannerState({
      rememberOnDevice,
      plan,
      settings: plannerSettings,
      groceryState,
    })
  }, [
    rememberOnDevice,
    plan,
    diagnostics,
    plannerSettings,
    groceryState,
    activeDay,
    planGenerationFingerprint,
  ])

  // Recompute plan summaries smoothly when targets change without wiping recipes
  const syncedPlan = useMemo(() => {
    if (!plan) return null
    return recomputePlanSummaries(plan, targets)
  }, [plan, targets])

  // Identify meals that now violate newly edited hard constraints (without mutating silently!)
  const conflictSlots = useMemo(() => {
    if (!syncedPlan) return []
    const conflicts = []
    const constraints = {
      foodPreference: regionalFoodPreferences.foodPreference,
      restrictions: regionalFoodPreferences.restrictions,
      intolerances: regionalFoodPreferences.intolerances,
      customAllergies: regionalFoodPreferences.customAllergies,
      religiousRestrictions: regionalFoodPreferences.religiousRestrictions,
      dislikedIngredients: plannerSettings.dislikedIngredients,
      allowUnknownAllergens: plannerSettings.allowUnknownAllergens,
      hardMaxPrepMinutes: plannerSettings.maxPrepMinutes,
    }

    for (const dayName of DAYS_OF_WEEK) {
      for (const slotId of syncedPlan.activeSlots || []) {
        const entry = syncedPlan.days?.[dayName]?.[slotId]
        if (!entry?.recipe) continue
        const check = evaluateRecipeHardEligibility(entry.recipe, constraints)
        if (!check.eligible) {
          conflicts.push({ dayName, slotId, recipe: entry.recipe, reasons: check.reasons })
        }
      }
    }
    return conflicts
  }, [syncedPlan, regionalFoodPreferences, plannerSettings])

  const preferencesChangedSinceGeneration = Boolean(
    syncedPlan && planGenerationFingerprint && planGenerationFingerprint !== currentFingerprint,
  )

  const consolidatedGrocery = useMemo(
    () =>
      consolidateWeeklyGroceryList({
        plan: syncedPlan,
        groceryState,
        measurementSystem: measurementPreferences?.system || 'metric',
      }),
    [syncedPlan, groceryState, measurementPreferences?.system],
  )

  const generateNewWeekPlan = useCallback(
    ({ preserveFixed = true, customSeed = null } = {}) => {
      if (!recipesReady || recipes.length === 0) return null
      if (syncedPlan) setPreviousPlanSnapshot(syncedPlan)

      const seed = customSeed ?? Date.now()
      const res = DeterministicPlanGenerator.generate({
        weekStartDate: getLocalWeekStartDate(new Date()),
        profile: globalUserProfile,
        preferences: regionalFoodPreferences,
        settings: plannerSettings,
        targets,
        recipes,
        existingPlan: preserveFixed ? syncedPlan : null,
        seed,
      })

      setPlan(res.plan)
      setDiagnostics(res.diagnostics)
      setPlanGenerationFingerprint(currentFingerprint)
      setLastSwapMessage('')
      return res
    },
    [
      recipesReady,
      recipes,
      syncedPlan,
      globalUserProfile,
      regionalFoodPreferences,
      plannerSettings,
      targets,
      currentFingerprint,
    ],
  )

  const regenerateDay = useCallback(
    (dayName) => {
      if (!syncedPlan || !recipesReady) return
      setPreviousPlanSnapshot(syncedPlan)
      const res = regenerateSingleDay({
        plan: syncedPlan,
        dayName,
        recipes,
        targets,
        profile: globalUserProfile,
        preferences: regionalFoodPreferences,
        settings: plannerSettings,
        seed: Date.now(),
      })
      if (res?.plan) {
        setPlan(res.plan)
        if (res.diagnostics) setDiagnostics(res.diagnostics)
      }
    },
    [syncedPlan, recipesReady, recipes, targets, globalUserProfile, regionalFoodPreferences, plannerSettings],
  )

  const replaceSlotRecipe = useCallback(
    ({ dayName, slotId, newRecipe, portionMultiplier = 1, keepLockState = true }) => {
      if (!syncedPlan || !newRecipe) return
      const { nextPlan, previousPlan } = applySlotReplacement({
        plan: syncedPlan,
        dayName,
        slotId,
        newRecipe,
        portionMultiplier,
        targets,
        keepLockState,
      })
      setPreviousPlanSnapshot(previousPlan)
      setPlan(nextPlan)
      setLastSwapMessage(`${dayName} ${slotId}: ${newRecipe.name}`)
    },
    [syncedPlan, targets],
  )

  const changeSlotPortion = useCallback(
    ({ dayName, slotId, portionMultiplier }) => {
      if (!syncedPlan) return { isFarFromSuggested: false }
      setPreviousPlanSnapshot(syncedPlan)
      const res = updateSlotPortionMultiplier({
        plan: syncedPlan,
        dayName,
        slotId,
        portionMultiplier,
        targets,
      })
      setPlan(res.nextPlan)
      return res
    },
    [syncedPlan, targets],
  )

  const toggleSlotLock = useCallback(
    (dayName, slotId) => {
      if (!syncedPlan?.days?.[dayName]?.[slotId]) return
      const prevSlot = syncedPlan.days[dayName][slotId]
      setPlan({
        ...syncedPlan,
        days: {
          ...syncedPlan.days,
          [dayName]: {
            ...syncedPlan.days[dayName],
            [slotId]: { ...prevSlot, locked: !prevSlot.locked },
          },
        },
      })
    },
    [syncedPlan],
  )

  const toggleSlotCompleted = useCallback(
    (dayName, slotId) => {
      if (!syncedPlan?.days?.[dayName]?.[slotId]) return
      const prevSlot = syncedPlan.days[dayName][slotId]
      const nextCompleted = !prevSlot.completed

      setPlan({
        ...syncedPlan,
        days: {
          ...syncedPlan.days,
          [dayName]: {
            ...syncedPlan.days[dayName],
            [slotId]: { ...prevSlot, completed: nextCompleted },
          },
        },
      })

      // Sync seamlessly with existing Dashboard meal tracking without changing behavior
      if (prevSlot.recipe) {
        const nut = prevSlot.recipe.nutrition?.perServingRaw
        const mult = prevSlot.portionMultiplier || 1
        toggleCompletedMealLog({
          dateKey: getLocalDateKey(new Date()),
          slotId: `${dayName.toLowerCase()}_${slotId}`,
          meal: {
            id: prevSlot.recipe.id,
            name: prevSlot.recipe.name,
            calories: nut?.energyKcal != null ? Math.round(nut.energyKcal * mult) : 0,
            protein: nut?.proteinG != null ? Math.round(nut.proteinG * mult * 10) / 10 : 0,
            carbs: nut?.carbsG != null ? Math.round(nut.carbsG * mult * 10) / 10 : 0,
            fat: nut?.fatG != null ? Math.round(nut.fatG * mult * 10) / 10 : 0,
            fibre: nut?.fibreG != null ? Math.round(nut.fibreG * mult * 10) / 10 : 0,
          },
        })
      }
    },
    [syncedPlan, toggleCompletedMealLog],
  )

  const undoLastChange = useCallback(() => {
    if (!previousPlanSnapshot) return
    const snapshot = previousPlanSnapshot
    setPreviousPlanSnapshot(null)
    setPlan(snapshot)
    setLastSwapMessage('')
  }, [previousPlanSnapshot])

  const updateSettings = useCallback((patch) => {
    setPlannerSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  // Grocery handlers
  const toggleGroceryChecked = useCallback((itemId) => {
    setGroceryState((prev) => {
      const exists = prev.checkedIds.includes(itemId)
      return {
        ...prev,
        checkedIds: exists
          ? prev.checkedIds.filter((id) => id !== itemId)
          : [...prev.checkedIds, itemId],
      }
    })
  }, [])

  const removeGroceryItem = useCallback((itemId) => {
    setGroceryState((prev) => ({
      ...prev,
      removedIds: prev.removedIds.includes(itemId) ? prev.removedIds : [...prev.removedIds, itemId],
    }))
  }, [])

  const restoreRemovedGroceryItems = useCallback((specificId = null) => {
    setGroceryState((prev) => ({
      ...prev,
      removedIds: specificId
        ? prev.removedIds.filter((id) => id !== specificId)
        : [],
    }))
  }, [])

  const clearCheckedGroceryItems = useCallback(() => {
    setGroceryState((prev) => ({ ...prev, checkedIds: [] }))
  }, [])

  const addCustomGroceryItem = useCallback((item) => {
    if (!item?.name?.trim()) return
    setGroceryState((prev) => ({
      ...prev,
      customItems: [
        ...prev.customItems,
        {
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: item.name.trim(),
          quantity: Number(item.quantity) > 0 ? Number(item.quantity) : 1,
          unit: item.unit || 'unit',
          category: item.category || 'Other Ingredients',
          isCustom: true,
        },
      ],
    }))
  }, [])

  const addUsdaFoodToGrocery = useCallback((food, amountGrams) => {
    if (!food) return
    setGroceryState((prev) => ({
      ...prev,
      customItems: mergeUsdaFoodIntoGroceryList(prev.customItems, food, amountGrams),
    }))
  }, [])

  const addUsdaFoodToLog = useCallback(
    (food, scaledResult, slotId) => {
      if (!food || !scaledResult) return
      addUsdaFoodLogEntry(food, scaledResult, { slotId })
    },
    [addUsdaFoodLogEntry],
  )

  const resetPlannerOnly = useCallback(() => {
    clearPlannerStorageOnly()
    clearInMemoryPlannerSession()
    setPlannerSettings({ ...DEFAULT_PLANNER_SETTINGS })
    setGroceryState({ ...DEFAULT_GROCERY_STATE })
    setPlan(null)
    setDiagnostics(null)
    setPreviousPlanSnapshot(null)
    setPlanGenerationFingerprint('')
  }, [])

  const value = useMemo(
    () => ({
      recipesReady,
      recipesError,
      retryLoadRecipes: loadRecipes,
      recipes,
      plan: syncedPlan,
      diagnostics,
      targets,
      plannerSettings,
      updateSettings,
      activeDay,
      setActiveDay,
      conflictSlots,
      preferencesChangedSinceGeneration,
      canUndo: Boolean(previousPlanSnapshot),
      lastSwapMessage,
      generateNewWeekPlan,
      regenerateDay,
      replaceSlotRecipe,
      changeSlotPortion,
      toggleSlotLock,
      toggleSlotCompleted,
      undoLastChange,
      consolidatedGrocery,
      groceryState,
      toggleGroceryChecked,
      removeGroceryItem,
      restoreRemovedGroceryItems,
      clearCheckedGroceryItems,
      addCustomGroceryItem,
      addUsdaFoodToGrocery,
      addUsdaFoodToLog,
      resetPlannerOnly,
      migratedFromLegacy: initialBoot.migratedFromLegacy,
      corruptedRecovered: initialBoot.corruptedRecovered,
      settingsOpen,
      setSettingsOpen,
      openSettings: () => setSettingsOpen(true),
    }),
    [
      recipesReady,
      recipesError,
      loadRecipes,
      recipes,
      syncedPlan,
      diagnostics,
      targets,
      plannerSettings,
      updateSettings,
      activeDay,
      conflictSlots,
      preferencesChangedSinceGeneration,
      previousPlanSnapshot,
      lastSwapMessage,
      generateNewWeekPlan,
      regenerateDay,
      replaceSlotRecipe,
      changeSlotPortion,
      toggleSlotLock,
      toggleSlotCompleted,
      undoLastChange,
      consolidatedGrocery,
      groceryState,
      toggleGroceryChecked,
      removeGroceryItem,
      restoreRemovedGroceryItems,
      clearCheckedGroceryItems,
      addCustomGroceryItem,
      addUsdaFoodToGrocery,
      addUsdaFoodToLog,
      resetPlannerOnly,
      initialBoot.migratedFromLegacy,
      initialBoot.corruptedRecovered,
      settingsOpen,
    ],
  )

  return <SmartPlannerContext.Provider value={value}>{children}</SmartPlannerContext.Provider>
}
