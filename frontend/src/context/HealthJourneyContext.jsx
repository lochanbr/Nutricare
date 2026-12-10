import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  EMPTY_ENERGY_INPUTS,
  ENERGY_STORAGE_KEY,
  mapHeroGoalToEnergyGoal,
} from '../data/energyCalculatorData'
import { TRANSLATIONS } from '../data/translations'
import { HealthJourneyContext } from './healthJourneyStore'

function readInitialEnergyState() {
  try {
    const raw = window.localStorage.getItem(ENERGY_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.rememberOnDevice === true && parsed?.inputs) {
      return {
        rememberOnDevice: true,
        inputs: { ...EMPTY_ENERGY_INPUTS, ...parsed.inputs },
      }
    }
  } catch {
    // Ignore storage errors
  }
  return null
}

/**
 * Provides temporary session-only goal selection, synced Energy Ring profile/goal,
 * and active UI language. Intentionally avoids persisting health inputs by default.
 */
export function HealthJourneyProvider({ children }) {
  const initialSaved = useMemo(() => readInitialEnergyState(), [])
  const [selectedGoal, setSelectedGoal] = useState(null)
  const [energyGoal, setEnergyGoal] = useState(
    () => initialSaved?.inputs?.goal || 'maintain',
  )
  const [journeyInputs, setJourneyInputs] = useState(
    () => initialSaved?.inputs || null,
  )
  const [language, setLanguage] = useState('en')

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const t = useMemo(() => {
    return TRANSLATIONS[language] || TRANSLATIONS.en
  }, [language])

  const toggleGoal = useCallback((goalId) => {
    setSelectedGoal((prev) => {
      const next = prev === goalId ? null : goalId
      const mapped = mapHeroGoalToEnergyGoal(next)
      if (mapped) {
        setEnergyGoal(mapped)
      }
      return next
    })
  }, [])

  const updateSelectedGoal = useCallback((goalId) => {
    setSelectedGoal(goalId)
    const mapped = mapHeroGoalToEnergyGoal(goalId)
    if (mapped) {
      setEnergyGoal(mapped)
    }
  }, [])

  const value = useMemo(
    () => ({
      selectedGoal,
      setSelectedGoal: updateSelectedGoal,
      toggleGoal,
      energyGoal,
      setEnergyGoal,
      journeyInputs,
      setJourneyInputs,
      language,
      setLanguage,
      t,
    }),
    [
      selectedGoal,
      updateSelectedGoal,
      toggleGoal,
      energyGoal,
      journeyInputs,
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
