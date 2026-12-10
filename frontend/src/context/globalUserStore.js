import { createContext } from 'react'
import { EMPTY_ENERGY_INPUTS } from '../data/energyCalculatorData'

export const GLOBAL_PROFILE_STORAGE_KEY = 'nutricare_global_profile_v1'

export const DEFAULT_GLOBAL_PROFILE = {
  ...EMPTY_ENERGY_INPUTS,
  name: '',
  countryCode: '', // Required in /journey; never auto-guessed from IP
  stateRegion: '',
  volumeUnit: 'L', // 'L' | 'fl_oz'
  measurementSystem: 'metric', // 'metric' | 'imperial'
}

export const GlobalUserContext = createContext(null)
