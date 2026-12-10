import { useCallback, useEffect, useMemo, useState } from 'react'
import { mapHeroGoalToEnergyGoal } from '../data/energyCalculatorData'
import { buildHomeBundleProxy } from '../data/translations'
import { useGlobalUser } from '../hooks/useGlobalUser'
import i18n, { getSavedLanguage, persistLanguage } from '../i18n'
import { HealthJourneyContext } from './healthJourneyStore'

/**
 * Provides Hero-to-Energy goal sync and persisted multi-language state
 * synchronized across i18next, GlobalUserContext, and document <html lang>.
 */
export function HealthJourneyProvider({ children }) {
  const { globalUserProfile, updateGlobalProfile } = useGlobalUser()
  const [selectedGoal, setSelectedGoal] = useState(null)
  const [language, setLanguageState] = useState(() => getSavedLanguage())

  useEffect(() => {
    persistLanguage(language)
    if (i18n.language !== language) {
      i18n.changeLanguage(language)
    }
  }, [language])

  const setLanguage = useCallback((nextCode) => {
    const clean = persistLanguage(nextCode)
    setLanguageState(clean)
    if (i18n.language !== clean) {
      i18n.changeLanguage(clean)
    }
  }, [])

  const t = useMemo(() => buildHomeBundleProxy(language), [language])

  const setEnergyGoal = useCallback(
    (goal) => {
      updateGlobalProfile({ goal })
    },
    [updateGlobalProfile],
  )

  const toggleGoal = useCallback(
    (goalId) => {
      setSelectedGoal((prev) => {
        const next = prev === goalId ? null : goalId
        const mapped = mapHeroGoalToEnergyGoal(next)
        if (mapped) {
          updateGlobalProfile({ goal: mapped })
        }
        return next
      })
    },
    [updateGlobalProfile],
  )

  const updateSelectedGoal = useCallback(
    (goalId) => {
      setSelectedGoal(goalId)
      const mapped = mapHeroGoalToEnergyGoal(goalId)
      if (mapped) {
        updateGlobalProfile({ goal: mapped })
      }
    },
    [updateGlobalProfile],
  )

  const value = useMemo(
    () => ({
      selectedGoal,
      setSelectedGoal: updateSelectedGoal,
      toggleGoal,
      energyGoal: globalUserProfile.goal,
      setEnergyGoal,
      journeyInputs: globalUserProfile,
      setJourneyInputs: updateGlobalProfile,
      language,
      setLanguage,
      t,
    }),
    [
      selectedGoal,
      updateSelectedGoal,
      toggleGoal,
      globalUserProfile,
      setEnergyGoal,
      updateGlobalProfile,
      language,
      setLanguage,
      t,
    ],
  )

  return (
    <HealthJourneyContext.Provider value={value}>
      {children}
    </HealthJourneyContext.Provider>
  )
}
