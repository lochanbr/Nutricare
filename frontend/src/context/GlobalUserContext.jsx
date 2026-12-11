import { useCallback, useEffect, useMemo, useState } from 'react'
import { getCountryByCode } from '../data/countriesData'
import { DEFAULT_DIET_PREFERENCES } from '../data/mealIngredients'
import { getLocalDateKey } from '../utils/dashboardAnalytics'
import { upsertUsdaFoodLogEntries } from '../utils/usdaDietIntegration'
import { computeEnergyProfile } from '../utils/calorieCalculations'
import { getCurrencySymbol } from '../utils/globalFormatting'
import { validateEnergyInputs } from '../utils/healthValidation'
import {
  cmToFeetInches,
  feetInchesToCm,
  kgToLbs,
  lbsToKg,
  roundTo,
} from '../utils/unitConversions'
import {
  DASHBOARD_STORAGE_KEY,
  DEFAULT_DASHBOARD_TRACKING,
  DEFAULT_FITNESS_PREFERENCES,
  DEFAULT_GLOBAL_PROFILE,
  FITNESS_PROGRESS_STORAGE_KEY,
  GLOBAL_PROFILE_STORAGE_KEY,
  GlobalUserContext,
} from './globalUserStore'

function loadOptedInGlobalState() {
  try {
    const raw = window.localStorage.getItem(GLOBAL_PROFILE_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.rememberOnDevice === true) {
      const savedFood = parsed.foodPreferences || {}
      return {
        rememberOnDevice: true,
        profile: { ...DEFAULT_GLOBAL_PROFILE, ...(parsed.profile || {}) },
        foodPreferences: {
          ...DEFAULT_DIET_PREFERENCES,
          ...savedFood,
          foodPreferenceSource:
            savedFood.foodPreferenceSource ||
            (savedFood.foodPreference ? 'user' : 'default'),
          mealPreferenceSource:
            savedFood.mealPreferenceSource ||
            (savedFood.mealPreference ? 'user' : 'default'),
          customCuisinesSource:
            savedFood.customCuisinesSource ||
            (Array.isArray(savedFood.customCuisines) && savedFood.customCuisines.length > 0
              ? 'user'
              : 'default'),
        },
        fitnessPreferences: {
          ...DEFAULT_FITNESS_PREFERENCES,
          ...(parsed.fitnessPreferences || {}),
        },
      }
    }
  } catch {
    // Ignore storage errors
  }
  return null
}

function loadOptedInFitnessProgress() {
  try {
    const raw = window.localStorage.getItem(FITNESS_PROGRESS_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.optIn === true && Array.isArray(parsed.history)) {
      return {
        optIn: true,
        history: parsed.history,
      }
    }
  } catch {
    // Ignore storage errors
  }
  return null
}

function loadOptedInDashboardTracking() {
  try {
    const raw = window.localStorage.getItem(DASHBOARD_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.optIn === true && parsed.tracking) {
      return {
        optIn: true,
        tracking: {
          ...DEFAULT_DASHBOARD_TRACKING,
          ...parsed.tracking,
        },
      }
    }
  } catch {
    // Ignore storage errors
  }
  return null
}

/**
 * Shared Global User Profile, CountryContext, MeasurementPreferences,
 * RegionalFoodPreferences, Fitness Preferences, and Dashboard Tracking across all NutriCare features.
 * Never persists sensitive health information without explicit opt-in consent.
 */
export function GlobalUserProvider({ children }) {
  const initialSaved = useMemo(() => loadOptedInGlobalState(), [])
  const initialFitnessProgress = useMemo(() => loadOptedInFitnessProgress(), [])
  const initialDashboard = useMemo(() => loadOptedInDashboardTracking(), [])

  const [rememberOnDevice, setRememberOnDevice] = useState(
    Boolean(initialSaved?.rememberOnDevice),
  )
  const [globalUserProfile, setGlobalUserProfile] = useState(
    () => initialSaved?.profile || DEFAULT_GLOBAL_PROFILE,
  )
  const [regionalFoodPreferences, setRegionalFoodPreferences] = useState(
    () => initialSaved?.foodPreferences || DEFAULT_DIET_PREFERENCES,
  )
  const [fitnessPreferences, setFitnessPreferences] = useState(
    () => initialSaved?.fitnessPreferences || DEFAULT_FITNESS_PREFERENCES,
  )
  const [fitnessProgressOptIn, setFitnessProgressOptIn] = useState(
    Boolean(initialFitnessProgress?.optIn),
  )
  const [workoutHistory, setWorkoutHistory] = useState(
    () => initialFitnessProgress?.history || [],
  )
  const [dashboardOptIn, setDashboardOptIn] = useState(
    Boolean(initialDashboard?.optIn),
  )
  const [dashboardTracking, setDashboardTracking] = useState(
    () => initialDashboard?.tracking || DEFAULT_DASHBOARD_TRACKING,
  )

  useEffect(() => {
    try {
      if (dashboardOptIn) {
        window.localStorage.setItem(
          DASHBOARD_STORAGE_KEY,
          JSON.stringify({
            optIn: true,
            tracking: dashboardTracking,
          }),
        )
      } else {
        window.localStorage.removeItem(DASHBOARD_STORAGE_KEY)
      }
    } catch {
      // Ignore storage errors
    }
  }, [dashboardOptIn, dashboardTracking])

  useEffect(() => {
    try {
      if (rememberOnDevice) {
        window.localStorage.setItem(
          GLOBAL_PROFILE_STORAGE_KEY,
          JSON.stringify({
            rememberOnDevice: true,
            profile: globalUserProfile,
            foodPreferences: regionalFoodPreferences,
            fitnessPreferences,
          }),
        )
      } else {
        window.localStorage.removeItem(GLOBAL_PROFILE_STORAGE_KEY)
      }
    } catch {
      // Ignore storage errors
    }
  }, [rememberOnDevice, globalUserProfile, regionalFoodPreferences, fitnessPreferences])

  useEffect(() => {
    try {
      if (fitnessProgressOptIn) {
        window.localStorage.setItem(
          FITNESS_PROGRESS_STORAGE_KEY,
          JSON.stringify({
            optIn: true,
            history: workoutHistory,
          }),
        )
      } else {
        window.localStorage.removeItem(FITNESS_PROGRESS_STORAGE_KEY)
      }
    } catch {
      // Ignore storage errors
    }
  }, [fitnessProgressOptIn, workoutHistory])

  const updateGlobalProfile = useCallback((patch) => {
    setGlobalUserProfile((prev) => ({ ...prev, ...patch }))
  }, [])

  const setMeasurementSystem = useCallback((nextSystem) => {
    setGlobalUserProfile((prev) => {
      if (nextSystem === 'imperial') {
        const currentCm = Number(prev.heightCm)
        const currentKg = Number(prev.weightKg)
        const convertedH =
          Number.isFinite(currentCm) && currentCm > 0
            ? cmToFeetInches(currentCm)
            : { feet: prev.heightFeet, inches: prev.heightInches }
        const convertedW =
          Number.isFinite(currentKg) && currentKg > 0
            ? String(roundTo(kgToLbs(currentKg), 1))
            : prev.weightLbs

        return {
          ...prev,
          measurementSystem: 'imperial',
          heightUnit: 'ft_in',
          heightFeet: String(convertedH.feet ?? ''),
          heightInches: String(convertedH.inches ?? ''),
          weightUnit: 'lbs',
          weightLbs: convertedW,
          volumeUnit: 'fl_oz',
        }
      }

      const ft = Number(prev.heightFeet)
      const inch = Number(prev.heightInches || 0)
      const currentLbs = Number(prev.weightLbs)
      const convertedCm =
        Number.isFinite(ft) && ft > 0
          ? String(roundTo(feetInchesToCm(ft, inch), 0))
          : prev.heightCm
      const convertedKg =
        Number.isFinite(currentLbs) && currentLbs > 0
          ? String(roundTo(lbsToKg(currentLbs), 1))
          : prev.weightKg

      return {
        ...prev,
        measurementSystem: 'metric',
        heightUnit: 'cm',
        heightCm: convertedCm,
        weightUnit: 'kg',
        weightKg: convertedKg,
        volumeUnit: 'L',
      }
    })
  }, [])

  const selectCountry = useCallback((countryCode) => {
    const country = getCountryByCode(countryCode)
    setGlobalUserProfile((prev) => {
      const nextSystem = country?.measurementSystem || prev.measurementSystem
      if (nextSystem === 'imperial' && prev.measurementSystem !== 'imperial') {
        const currentCm = Number(prev.heightCm)
        const currentKg = Number(prev.weightKg)
        const convertedH =
          Number.isFinite(currentCm) && currentCm > 0
            ? cmToFeetInches(currentCm)
            : { feet: prev.heightFeet, inches: prev.heightInches }
        const convertedW =
          Number.isFinite(currentKg) && currentKg > 0
            ? String(roundTo(kgToLbs(currentKg), 1))
            : prev.weightLbs

        return {
          ...prev,
          countryCode: country ? country.code : '',
          measurementSystem: 'imperial',
          heightUnit: 'ft_in',
          heightFeet: String(convertedH.feet ?? ''),
          heightInches: String(convertedH.inches ?? ''),
          weightUnit: 'lbs',
          weightLbs: convertedW,
          volumeUnit: 'fl_oz',
        }
      }

      if (nextSystem === 'metric' && prev.measurementSystem !== 'metric') {
        const ft = Number(prev.heightFeet)
        const inch = Number(prev.heightInches || 0)
        const currentLbs = Number(prev.weightLbs)
        const convertedCm =
          Number.isFinite(ft) && ft > 0
            ? String(roundTo(feetInchesToCm(ft, inch), 0))
            : prev.heightCm
        const convertedKg =
          Number.isFinite(currentLbs) && currentLbs > 0
            ? String(roundTo(lbsToKg(currentLbs), 1))
            : prev.weightKg

        return {
          ...prev,
          countryCode: country ? country.code : '',
          measurementSystem: 'metric',
          heightUnit: 'cm',
          heightCm: convertedCm,
          weightUnit: 'kg',
          weightKg: convertedKg,
          volumeUnit: 'L',
        }
      }

      return {
        ...prev,
        countryCode: country ? country.code : '',
      }
    })

    if (country) {
      setRegionalFoodPreferences((prev) => {
        const next = { ...prev }
        // Only update fields the user has NOT explicitly chosen
        if (prev.mealPreferenceSource !== 'user') {
          next.mealPreference = 'mixed'
          next.mealPreferenceSource = 'default'
        }
        if (prev.customCuisinesSource !== 'user') {
          next.customCuisines = country.defaultPrimaryCuisines || []
          next.customCuisinesSource = 'default'
        }
        return next
      })
    }
  }, [])

  const logCompletedWorkout = useCallback((summary) => {
    if (!summary) return
    setWorkoutHistory((prev) => [summary, ...prev].slice(0, 50))
  }, [])

  const resetFitnessProgress = useCallback(() => {
    setWorkoutHistory([])
    setFitnessProgressOptIn(false)
    try {
      window.localStorage.removeItem(FITNESS_PROGRESS_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }, [])

  const toggleCompletedMealLog = useCallback(({ dateKey, slotId, meal }) => {
    if (!dateKey || !slotId || !meal) return
    setDashboardTracking((prev) => {
      const exists = prev.mealEntries.some(
        (m) => m.dateKey === dateKey && m.slotId === slotId && m.mealId === meal.id,
      )
      if (exists) {
        return {
          ...prev,
          mealEntries: prev.mealEntries.filter(
            (m) => !(m.dateKey === dateKey && m.slotId === slotId && m.mealId === meal.id),
          ),
        }
      }
      const nextEntry = {
        id: `meal-${Date.now()}-${slotId}`,
        dateKey,
        slotId,
        mealId: meal.id,
        name: meal.name,
        calories: Number(meal.calories || 0),
        protein: Number(meal.protein || 0),
        carbs: Number(meal.carbs || 0),
        fat: Number(meal.fat || 0),
        fibre: Number(meal.fibre || 0),
        timestamp: new Date().toISOString(),
      }
      return {
        ...prev,
        mealEntries: [nextEntry, ...prev.mealEntries],
      }
    })
  }, [])

  const addMealLogEntry = useCallback((entry) => {
    if (!entry) return
    setDashboardTracking((prev) => ({
      ...prev,
      mealEntries: [
        {
          id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
          ...entry,
        },
        ...prev.mealEntries,
      ],
    }))
  }, [])

  const addUsdaFoodLogEntry = useCallback((food, scaledResult, options = {}) => {
    if (!food || !scaledResult) return null
    const dateKey = options.dateKey || getLocalDateKey(new Date())
    const slotId = options.slotId || 'usda_food'
    let savedEntry = null
    setDashboardTracking((prev) => {
      const result = upsertUsdaFoodLogEntries(prev.mealEntries, food, scaledResult, {
        dateKey,
        slotId,
      })
      savedEntry = result.entry
      return {
        ...prev,
        mealEntries: result.entries,
      }
    })
    return savedEntry
  }, [])

  const removeMealLogEntry = useCallback((id) => {
    setDashboardTracking((prev) => ({
      ...prev,
      mealEntries: prev.mealEntries.filter((m) => m.id !== id),
    }))
  }, [])

  const setWaterGoalMl = useCallback((ml) => {
    const val = Number(ml)
    if (!Number.isFinite(val) || val < 250 || val > 8000) return
    setDashboardTracking((prev) => ({ ...prev, waterGoalMl: Math.round(val) }))
  }, [])

  const addWaterEntry = useCallback((amountMl, dateKey) => {
    const val = Number(amountMl)
    if (!Number.isFinite(val) || val <= 0) return
    setDashboardTracking((prev) => ({
      ...prev,
      waterEntries: [
        {
          id: `water-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dateKey,
          amountMl: Math.round(val),
          timestamp: new Date().toISOString(),
        },
        ...prev.waterEntries,
      ],
    }))
  }, [])

  const removeWaterEntry = useCallback((id) => {
    setDashboardTracking((prev) => ({
      ...prev,
      waterEntries: prev.waterEntries.filter((w) => w.id !== id),
    }))
  }, [])

  const saveSleepEntry = useCallback((entry) => {
    if (!entry || !entry.dateKey) return
    setDashboardTracking((prev) => {
      const remaining = prev.sleepEntries.filter((s) => s.dateKey !== entry.dateKey)
      return {
        ...prev,
        sleepEntries: [
          {
            id: entry.id || `sleep-${Date.now()}`,
            timestamp: new Date().toISOString(),
            ...entry,
          },
          ...remaining,
        ],
      }
    })
  }, [])

  const removeSleepEntry = useCallback((id) => {
    setDashboardTracking((prev) => ({
      ...prev,
      sleepEntries: prev.sleepEntries.filter((s) => s.id !== id),
    }))
  }, [])

  const addWeightEntry = useCallback((entry) => {
    if (!entry || !Number.isFinite(Number(entry.weightKg))) return
    setDashboardTracking((prev) => ({
      ...prev,
      weightEntries: [
        {
          id: `weight-${Date.now()}`,
          timestamp: new Date().toISOString(),
          ...entry,
          weightKg: Math.round(Number(entry.weightKg) * 10) / 10,
        },
        ...prev.weightEntries,
      ],
    }))
  }, [])

  const updateWeightEntry = useCallback((id, patch) => {
    setDashboardTracking((prev) => ({
      ...prev,
      weightEntries: prev.weightEntries.map((w) =>
        w.id === id ? { ...w, ...patch } : w,
      ),
    }))
  }, [])

  const removeWeightEntry = useCallback((id) => {
    setDashboardTracking((prev) => ({
      ...prev,
      weightEntries: prev.weightEntries.filter((w) => w.id !== id),
    }))
  }, [])

  const setShowWeightTracker = useCallback((visible) => {
    setDashboardTracking((prev) => ({ ...prev, showWeightTracker: Boolean(visible) }))
  }, [])

  const resetDashboardTracking = useCallback(() => {
    setDashboardTracking(DEFAULT_DASHBOARD_TRACKING)
    setDashboardOptIn(false)
    try {
      window.localStorage.removeItem(DASHBOARD_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }, [])

  const resetGlobalProfile = useCallback(() => {
    setRememberOnDevice(false)
    setGlobalUserProfile(DEFAULT_GLOBAL_PROFILE)
    setRegionalFoodPreferences(DEFAULT_DIET_PREFERENCES)
    setFitnessPreferences(DEFAULT_FITNESS_PREFERENCES)
    try {
      window.localStorage.removeItem(GLOBAL_PROFILE_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }, [])

  const country = useMemo(
    () => getCountryByCode(globalUserProfile.countryCode),
    [globalUserProfile.countryCode],
  )

  const countryContext = useMemo(
    () => ({
      country,
      countryCode: country?.code || '',
      countryName: country?.name || '',
      flag: country?.flag || '🌍',
      isCountrySelected: Boolean(country),
      currencyCode: country?.currencyCode || 'USD',
      currencySymbol: getCurrencySymbol(country?.currencyCode || 'USD'),
      defaultCuisine: country?.defaultCuisine || '',
      defaultPrimaryCuisines: country?.defaultPrimaryCuisines || [],
      unM49Region: country?.unM49Region || '',
      labelConvention:
        country?.labelConvention ||
        'Global Standard (Per 100 g/ml & Per Serving)',
      foodExamples: country?.foodExamples || [
        'Whole grains & staples',
        'Beans, lentils or local proteins',
        'Seasonal vegetables & fruits',
      ],
      selectCountry,
    }),
    [country, selectCountry],
  )

  const measurementPreferences = useMemo(
    () => ({
      system: globalUserProfile.measurementSystem,
      heightUnit: globalUserProfile.heightUnit,
      weightUnit: globalUserProfile.weightUnit,
      volumeUnit: globalUserProfile.volumeUnit,
      setMeasurementSystem,
      setUnits: updateGlobalProfile,
    }),
    [
      globalUserProfile.measurementSystem,
      globalUserProfile.heightUnit,
      globalUserProfile.weightUnit,
      globalUserProfile.volumeUnit,
      setMeasurementSystem,
      updateGlobalProfile,
    ],
  )

  const profileValidation = useMemo(
    () => validateEnergyInputs(globalUserProfile),
    [globalUserProfile],
  )

  const energyProfile = useMemo(() => {
    if (!profileValidation.canCalculate) return null
    return computeEnergyProfile({
      age: profileValidation.normalized.age,
      heightCm: profileValidation.normalized.heightCm,
      weightKg: profileValidation.normalized.weightKg,
      formulaRef: globalUserProfile.formulaRef,
      activityLevel: globalUserProfile.activityLevel,
      goal: globalUserProfile.goal,
    })
  }, [
    profileValidation,
    globalUserProfile.formulaRef,
    globalUserProfile.activityLevel,
    globalUserProfile.goal,
  ])

  const recommendationContext = useMemo(
    () => ({
      profileValidation,
      energyProfile,
      isProfileComplete:
        profileValidation.canCalculate && Boolean(country),
      canPersonalizeTargets: profileValidation.canCalculate,
      countryContext,
      measurementPreferences,
      regionalFoodPreferences,
      fitnessPreferences,
    }),
    [
      profileValidation,
      energyProfile,
      country,
      countryContext,
      measurementPreferences,
      regionalFoodPreferences,
      fitnessPreferences,
    ],
  )

  const value = useMemo(
    () => ({
      globalUserProfile,
      updateGlobalProfile,
      setGlobalUserProfile,
      countryContext,
      measurementPreferences,
      regionalFoodPreferences,
      setRegionalFoodPreferences,
      fitnessPreferences,
      setFitnessPreferences,
      fitnessProgressOptIn,
      setFitnessProgressOptIn,
      workoutHistory,
      logCompletedWorkout,
      resetFitnessProgress,
      dashboardOptIn,
      setDashboardOptIn,
      dashboardTracking,
      toggleCompletedMealLog,
      addMealLogEntry,
      addUsdaFoodLogEntry,
      removeMealLogEntry,
      setWaterGoalMl,
      addWaterEntry,
      removeWaterEntry,
      saveSleepEntry,
      removeSleepEntry,
      addWeightEntry,
      updateWeightEntry,
      removeWeightEntry,
      setShowWeightTracker,
      resetDashboardTracking,
      recommendationContext,
      rememberOnDevice,
      setRememberOnDevice,
      resetGlobalProfile,
    }),
    [
      globalUserProfile,
      updateGlobalProfile,
      countryContext,
      measurementPreferences,
      regionalFoodPreferences,
      fitnessPreferences,
      fitnessProgressOptIn,
      workoutHistory,
      logCompletedWorkout,
      resetFitnessProgress,
      dashboardOptIn,
      dashboardTracking,
      toggleCompletedMealLog,
      addMealLogEntry,
      addUsdaFoodLogEntry,
      removeMealLogEntry,
      setWaterGoalMl,
      addWaterEntry,
      removeWaterEntry,
      saveSleepEntry,
      removeSleepEntry,
      addWeightEntry,
      updateWeightEntry,
      removeWeightEntry,
      setShowWeightTracker,
      resetDashboardTracking,
      recommendationContext,
      rememberOnDevice,
      resetGlobalProfile,
    ],
  )

  return (
    <GlobalUserContext.Provider value={value}>
      {children}
    </GlobalUserContext.Provider>
  )
}
