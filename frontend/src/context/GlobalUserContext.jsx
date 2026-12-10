import { useCallback, useEffect, useMemo, useState } from 'react'
import { getCountryByCode } from '../data/countriesData'
import { DEFAULT_DIET_PREFERENCES } from '../data/mealIngredients'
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
  DEFAULT_GLOBAL_PROFILE,
  GLOBAL_PROFILE_STORAGE_KEY,
  GlobalUserContext,
} from './globalUserStore'

function loadOptedInGlobalState() {
  try {
    const raw = window.localStorage.getItem(GLOBAL_PROFILE_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.rememberOnDevice === true) {
      return {
        rememberOnDevice: true,
        profile: { ...DEFAULT_GLOBAL_PROFILE, ...(parsed.profile || {}) },
        foodPreferences: {
          ...DEFAULT_DIET_PREFERENCES,
          ...(parsed.foodPreferences || {}),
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
 * RegionalFoodPreferences, and RecommendationContext across all NutriCare features.
 * Never persists sensitive health information without explicit opt-in consent.
 */
export function GlobalUserProvider({ children }) {
  const initialSaved = useMemo(() => loadOptedInGlobalState(), [])

  const [rememberOnDevice, setRememberOnDevice] = useState(
    Boolean(initialSaved?.rememberOnDevice),
  )
  const [globalUserProfile, setGlobalUserProfile] = useState(
    () => initialSaved?.profile || DEFAULT_GLOBAL_PROFILE,
  )
  const [regionalFoodPreferences, setRegionalFoodPreferences] = useState(
    () => initialSaved?.foodPreferences || DEFAULT_DIET_PREFERENCES,
  )

  useEffect(() => {
    try {
      if (rememberOnDevice) {
        window.localStorage.setItem(
          GLOBAL_PROFILE_STORAGE_KEY,
          JSON.stringify({
            rememberOnDevice: true,
            profile: globalUserProfile,
            foodPreferences: regionalFoodPreferences,
          }),
        )
      } else {
        window.localStorage.removeItem(GLOBAL_PROFILE_STORAGE_KEY)
      }
    } catch {
      // Ignore storage errors
    }
  }, [rememberOnDevice, globalUserProfile, regionalFoodPreferences])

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

    if (country?.defaultCuisine) {
      setRegionalFoodPreferences((prev) => ({
        ...prev,
        mealPreference: country.defaultCuisine,
      }))
    }
  }, [])

  const resetGlobalProfile = useCallback(() => {
    setRememberOnDevice(false)
    setGlobalUserProfile(DEFAULT_GLOBAL_PROFILE)
    setRegionalFoodPreferences(DEFAULT_DIET_PREFERENCES)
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
    }),
    [
      profileValidation,
      energyProfile,
      country,
      countryContext,
      measurementPreferences,
      regionalFoodPreferences,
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
