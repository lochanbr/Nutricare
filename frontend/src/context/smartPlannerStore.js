import { createContext } from 'react'

export const SmartPlannerContext = createContext(null)

let inMemorySession = null

export function getInMemoryPlannerSession() {
  return inMemorySession
}

export function setInMemoryPlannerSession(snapshot) {
  inMemorySession = snapshot
}

export function clearInMemoryPlannerSession() {
  inMemorySession = null
}
