import { createContext } from 'react'
import { EMPTY_ENERGY_INPUTS } from '../data/energyCalculatorData.js'

export const GLOBAL_PROFILE_STORAGE_KEY = 'nutricare_global_profile_v1'
export const FITNESS_PROGRESS_STORAGE_KEY = 'nutricare_fitness_progress_v1'
export const DASHBOARD_STORAGE_KEY = 'nutricare_dashboard_tracking_v1'

export const DEFAULT_GLOBAL_PROFILE = {
  ...EMPTY_ENERGY_INPUTS,
  name: '',
  countryCode: '', // Required in /journey; never auto-guessed from IP
  stateRegion: '',
  volumeUnit: 'L', // 'L' | 'fl_oz'
  measurementSystem: 'metric', // 'metric' | 'imperial'
}

export const DEFAULT_FITNESS_PREFERENCES = {
  experience: 'beginner', // 'beginner' | 'intermediate' | 'advanced'
  location: 'home', // 'home' | 'gym' | 'outdoors' | 'anywhere'
  equipment: ['no_equipment'], // 'no_equipment' | 'dumbbells' | 'resistance_bands' | 'barbell' | 'full_gym'
  customEquipment: '',
  durationMinutes: '25', // '15' | '25' | '40' | '55' | '70'
  objective: 'general_fitness', // 'general_fitness' | 'strength' | 'muscle' | 'cardio' | 'flexibility' | 'weight_management'
  trainingDaysPerWeek: 4, // 3 | 4 | 5 | 6
}

export const DEFAULT_DASHBOARD_TRACKING = {
  mealEntries: [], // [{ id, dateKey, slotId, mealId, name, calories, protein, carbs, fat, fibre, timestamp }]
  waterGoalMl: 2000, // User-customizable baseline
  waterEntries: [], // [{ id, dateKey, amountMl, timestamp }]
  sleepEntries: [], // [{ id, dateKey, bedtime, wakeTime, durationHours, quality, timestamp }]
  weightEntries: [], // [{ id, dateKey, weightKg, note, timestamp }]
  showWeightTracker: true,
}

export const GlobalUserContext = createContext(null)
