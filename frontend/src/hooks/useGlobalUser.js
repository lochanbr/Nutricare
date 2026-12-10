import { useContext } from 'react'
import { GlobalUserContext } from '../context/globalUserStore'

export function useGlobalUser() {
  const context = useContext(GlobalUserContext)
  if (!context) {
    throw new Error('useGlobalUser must be used within GlobalUserProvider')
  }
  return context
}
