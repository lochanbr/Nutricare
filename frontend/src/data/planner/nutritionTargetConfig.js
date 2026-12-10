/**
 * Centralized Safety Bounds, Macro Ranges & Slot Budget Configuration
 * Documented conservative nutrition bounds extending existing calorieCalculations.js rules.
 */
import { CONSERVATIVE_FLOOR_KCAL } from '../../utils/calorieCalculations.js'

export const PLANNER_SAFETY_CONFIG = Object.freeze({
  // Adult daily minimum floor aligned with calorieCalculations.js (never breached under any goal)
  adultMinCalories: CONSERVATIVE_FLOOR_KCAL, // 1200 kcal
  // Conservative maximum daily deficit cap (strictly bounded by BOTH % and kcal)
  maxDeficitPercentOfTdee: 0.2,
  maxDeficitKcal: 500,
  // Growth-appropriate conservative baseline estimates for under-18 users when adult BMR is gated
  // Zero deficit permitted; maintenance/variety emphasis only.
  under18BaselineByAgeBand: [
    { minAge: 1, maxAge: 8, targetKcal: 1400, fibreTargetG: 19 },
    { minAge: 9, maxAge: 13, targetKcal: 1800, fibreTargetG: 25 },
    { minAge: 14, maxAge: 17, targetKcal: 2100, fibreTargetG: 28 },
  ],
  // Adult macro target bounds (AMDR-aligned & NutriCare protein range 0.8–2.0 g/kg)
  proteinPerKgBounds: { min: 0.8, max: 2.0 },
  macroEnergyShareBounds: {
    carbsPct: { min: 0.45, max: 0.65 },
    fatPct: { min: 0.2, max: 0.35 },
  },
  adultFibreRangeG: { min: 25, max: 38 },
  // Daily energy tolerance bands
  dailyFitPreferredTolerance: 0.05, // ±5%
  dailyFitRelaxedTolerance: 0.1,  // ±10%
  weeklyAvgTolerance: 0.03,       // ±3%
  // Auto portion scaling bounds in 0.25 steps; manual user bounds
  autoPortionMin: 0.75,
  autoPortionMax: 1.5,
  autoPortionStep: 0.25,
  manualPortionMin: 0.5,
  manualPortionMax: 3.0,
})

export const SLOT_BUDGET_SHARES = Object.freeze({
  default4Slots: {
    breakfast: 0.25,
    lunch: 0.34,
    snack: 0.11,
    dinner: 0.30,
  },
  threeSlots: {
    breakfast: 0.28,
    lunch: 0.38,
    dinner: 0.34,
  },
})

export const CAUTION_CONDITIONS = Object.freeze([
  'pregnancy',
  'lactation',
  'diabetes',
  'kidney',
  'eating_disorder',
  'older_adult',
])

export const DEFAULT_INGREDIENT_GROUP_WEEKLY_CAPS = Object.freeze({
  poultry: 2,
  fish_seafood: 3,
  egg_centred: 3,
  dairy_paneer: 2,
  soy_tofu: 3,
  lentils_dal: 4,
  chickpeas_beans: 4,
  rice_millet: 4,
  oats_grains: 4,
  vegetables_greens: 6,
  fruits_nuts: 5,
})
