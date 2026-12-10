import { useContext } from 'react'
import { SmartPlannerContext } from '../context/smartPlannerStore'

export function useSmartPlanner() {
  const ctx = useContext(SmartPlannerContext)
  if (!ctx) {
    throw new Error('useSmartPlanner must be used inside SmartPlannerProvider')
  }
  return ctx
}
