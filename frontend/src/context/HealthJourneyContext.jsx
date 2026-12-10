import { useCallback, useEffect, useMemo, useState } from 'react'
import { mapHeroGoalToEnergyGoal } from '../data/energyCalculatorData'
import { TRANSLATIONS } from '../data/translations'
import { useGlobalUser } from '../hooks/useGlobalUser'
import { HealthJourneyContext } from './healthJourneyStore'

/**
 * Provides Hero-to-Energy goal sync and active UI language,
 * backed directly by GlobalUserContext for unified profile sharing.
 */
export function HealthJourneyProvider({ children }) {
  const { globalUserProfile, updateGlobalProfile } = useGlobalUser()
  const [selectedGoal, setSelectedGoal] = useState(null)
  const [language, setLanguage] = useState('en')

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const t = useMemo(() => {
    return TRANSLATIONS[language] || TRANSLATIONS.en
  }, [language])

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
      t,
    ],
  )

  return (
    <HealthJourneyContext.Provider value={value}>
      {children}
    </HealthJourneyContext.Provider>
  )
}
