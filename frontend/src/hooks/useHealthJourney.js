import { useContext } from 'react'
import { HealthJourneyContext } from '../context/healthJourneyStore'

export function useHealthJourney() {
  const context = useContext(HealthJourneyContext)
  if (!context) {
    throw new Error('useHealthJourney must be used within HealthJourneyProvider')
  }
  return context
}
