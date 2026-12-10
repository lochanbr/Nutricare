/**
 * NutriCare Energy Ring Calculation Engine
 * Implements the Mifflin-St Jeor equation with transparent ranges and macro estimates.
 */

export const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extra_active: 1.9,
}

export const GOAL_ADJUSTMENTS = {
  lose: { minDelta: -500, maxDelta: -300, midpointDelta: -400 },
  maintain: { minDelta: -100, maxDelta: 100, midpointDelta: 0 },
  gain: { minDelta: 200, maxDelta: 300, midpointDelta: 250 },
}

/**
 * Documented initial macro ratio (must sum to 100%).
 * Kept independent so future phases can customize ratios by meal style or goal.
 */
export const DEFAULT_MACRO_RATIOS = [
  { id: 'protein', percent: 25, kcalPerGram: 4 },
  { id: 'carbohydrates', percent: 45, kcalPerGram: 4 },
  { id: 'fats', percent: 30, kcalPerGram: 9 },
]

export const CONSERVATIVE_FLOOR_KCAL = 1200

/**
 * Rounds calories cleanly to the nearest step (default 10 kcal) to avoid false precision.
 */
export function roundCalories(value, step = 10) {
  if (!Number.isFinite(value)) return 0
  return Math.round(value / step) * step
}

/**
 * Mifflin-St Jeor BMR formula for female reference.
 */
export function calculateFemaleBmr(weightKg, heightCm, age) {
  return 10 * weightKg + 6.25 * heightCm - 5 * age - 161
}

/**
 * Mifflin-St Jeor BMR formula for male reference.
 */
export function calculateMaleBmr(weightKg, heightCm, age) {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + 5
}

/**
 * Calculates BMR for 'female', 'male', or 'average' (arithmetic mean of both).
 */
export function calculateBmr({ weightKg, heightCm, age, formulaRef }) {
  const femaleBmr = calculateFemaleBmr(weightKg, heightCm, age)
  const maleBmr = calculateMaleBmr(weightKg, heightCm, age)

  if (formulaRef === 'female') return femaleBmr
  if (formulaRef === 'male') return maleBmr
  return (femaleBmr + maleBmr) / 2
}

/**
 * Calculates TDEE = BMR * activity multiplier.
 */
export function calculateTdee(bmr, activityLevel) {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || ACTIVITY_MULTIPLIERS.moderately_active
  return bmr * multiplier
}

/**
 * Computes conservative goal-based daily calorie range and midpoint.
 */
export function calculateGoalCalories(tdee, goal) {
  const adjustment = GOAL_ADJUSTMENTS[goal] || GOAL_ADJUSTMENTS.maintain
  const rawMin = tdee + adjustment.minDelta
  const rawMax = tdee + adjustment.maxDelta
  const rawMid = tdee + adjustment.midpointDelta

  const hitsConservativeFloor = goal === 'lose' && rawMin < CONSERVATIVE_FLOOR_KCAL

  const min = roundCalories(
    goal === 'lose' ? Math.max(CONSERVATIVE_FLOOR_KCAL, rawMin) : rawMin,
  )
  const max = roundCalories(
    goal === 'lose' ? Math.max(CONSERVATIVE_FLOOR_KCAL, rawMax) : rawMax,
  )
  const midpoint = roundCalories(
    goal === 'lose' ? Math.max(CONSERVATIVE_FLOOR_KCAL, rawMid) : rawMid,
  )

  return {
    min: Math.min(min, max),
    max: Math.max(min, max),
    midpoint,
    hitsConservativeFloor,
  }
}

/**
 * Calculates suggested macronutrient distribution (grams & exact 100% shares)
 * for a given daily calorie estimate or range.
 */
export function calculateMacroPlate(targetCalories, minCalories = null, maxCalories = null) {
  const totalPercent = DEFAULT_MACRO_RATIOS.reduce((sum, item) => sum + item.percent, 0)
  // Normalize percentages defensively using largest remainder so displayed shares always sum to 100
  const rawShares = DEFAULT_MACRO_RATIOS.map((item) => (item.percent / totalPercent) * 100)
  const floored = rawShares.map((s) => Math.floor(s))
  let remainder = 100 - floored.reduce((a, b) => a + b, 0)
  const order = rawShares
    .map((s, idx) => ({ idx, frac: s - floored[idx] }))
    .sort((a, b) => b.frac - a.frac)
  for (let i = 0; i < remainder; i += 1) {
    floored[order[i].idx] += 1
  }

  return DEFAULT_MACRO_RATIOS.map((macro, index) => {
    const percent = floored[index]
    const share = percent / 100
    const grams = Math.round((targetCalories * share) / macro.kcalPerGram)
    const minGrams =
      minCalories != null
        ? Math.round((minCalories * share) / macro.kcalPerGram)
        : grams
    const maxGrams =
      maxCalories != null
        ? Math.round((maxCalories * share) / macro.kcalPerGram)
        : grams

    return {
      id: macro.id,
      percent,
      kcalPerGram: macro.kcalPerGram,
      calories: Math.round(targetCalories * share),
      grams,
      minGrams: Math.min(minGrams, maxGrams),
      maxGrams: Math.max(minGrams, maxGrams),
    }
  })
}

/**
 * Full calculation pipeline returning BMR, TDEE, maintenance range, goal target, and macros.
 */
export function computeEnergyProfile({
  age,
  heightCm,
  weightKg,
  formulaRef,
  activityLevel,
  goal,
}) {
  const rawBmr = calculateBmr({ weightKg, heightCm, age, formulaRef })
  const rawTdee = calculateTdee(rawBmr, activityLevel)

  const bmr = roundCalories(rawBmr)
  const tdee = roundCalories(rawTdee)
  const maintenanceRange = {
    min: roundCalories(rawTdee - 100),
    max: roundCalories(rawTdee + 100),
  }

  const goalTarget = calculateGoalCalories(rawTdee, goal)
  const macros = calculateMacroPlate(
    goalTarget.midpoint,
    goalTarget.min,
    goalTarget.max,
  )

  return {
    bmr,
    tdee,
    multiplier: ACTIVITY_MULTIPLIERS[activityLevel] || ACTIVITY_MULTIPLIERS.moderately_active,
    maintenanceRange,
    goalTarget,
    macros,
  }
}
