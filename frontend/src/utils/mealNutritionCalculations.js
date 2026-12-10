import { DAYS_OF_WEEK, MEAL_SLOTS } from '../data/mealIngredients.js'

/**
 * Sums daily nutrition & optional user/INR illustrative cost across active meal slots.
 * Does NOT invent FX rates for non-INR countries: sums `customMealPrices[meal.id]` only when provided.
 */
export function calculateDailyTotals(dayMeals, options = {}) {
  const { activeSlotIds = null, customMealPrices = {} } = options
  const slotList = activeSlotIds
    ? MEAL_SLOTS.filter((s) => activeSlotIds.includes(s.id))
    : MEAL_SLOTS

  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fibre: 0,
    estimatedCostInr: 0,
    customLocalCost: 0,
    mealsWithCustomPrice: 0,
    mealsWithInrEstimate: 0,
    mealCount: 0,
  }

  if (!dayMeals) return totals

  for (const slot of slotList) {
    const meal = dayMeals[slot.id]
    if (!meal) continue
    totals.calories += Number(meal.calories || 0)
    totals.protein += Number(meal.protein || 0)
    totals.carbs += Number(meal.carbs || 0)
    totals.fat += Number(meal.fat || 0)
    totals.fibre += Number(meal.fibre || 0)

    if (meal.estimatedCostInr != null && Number.isFinite(Number(meal.estimatedCostInr))) {
      totals.estimatedCostInr += Number(meal.estimatedCostInr)
      totals.mealsWithInrEstimate += 1
    }

    const customVal = customMealPrices?.[meal.id]
    if (customVal !== undefined && customVal !== null && customVal !== '' && Number.isFinite(Number(customVal))) {
      totals.customLocalCost += Number(customVal)
      totals.mealsWithCustomPrice += 1
    }

    totals.mealCount += 1
  }

  return {
    calories: Math.round(totals.calories),
    protein: Math.round(totals.protein * 10) / 10,
    carbs: Math.round(totals.carbs * 10) / 10,
    fat: Math.round(totals.fat * 10) / 10,
    fibre: Math.round(totals.fibre * 10) / 10,
    estimatedCostInr: Math.round(totals.estimatedCostInr),
    customLocalCost: Math.round(totals.customLocalCost * 100) / 100,
    mealsWithCustomPrice: totals.mealsWithCustomPrice,
    mealsWithInrEstimate: totals.mealsWithInrEstimate,
    mealCount: totals.mealCount,
  }
}

/**
 * Calculates weekly totals and daily averages across Monday–Sunday.
 */
export function calculateWeeklyNutritionSummary(weeklyPlan, options = {}) {
  if (!weeklyPlan) return null
  let sumCal = 0
  let sumProt = 0
  let sumCarbs = 0
  let sumFat = 0
  let sumFibre = 0
  let sumCost = 0
  let sumCustomCost = 0
  let customCostEntries = 0
  let activeDays = 0

  for (const day of DAYS_OF_WEEK) {
    const dayTotals = calculateDailyTotals(weeklyPlan[day], options)
    if (dayTotals.mealCount > 0) {
      activeDays += 1
      sumCal += dayTotals.calories
      sumProt += dayTotals.protein
      sumCarbs += dayTotals.carbs
      sumFat += dayTotals.fat
      sumFibre += dayTotals.fibre
      sumCost += dayTotals.estimatedCostInr
      sumCustomCost += dayTotals.customLocalCost
      customCostEntries += dayTotals.mealsWithCustomPrice
    }
  }

  const divisor = Math.max(1, activeDays)
  return {
    totalWeeklyCostInr: Math.round(sumCost),
    totalWeeklyCustomCost: Math.round(sumCustomCost * 100) / 100,
    hasCustomCostData: customCostEntries > 0,
    averageDaily: {
      calories: Math.round(sumCal / divisor),
      protein: Math.round((sumProt / divisor) * 10) / 10,
      carbs: Math.round((sumCarbs / divisor) * 10) / 10,
      fat: Math.round((sumFat / divisor) * 10) / 10,
      fibre: Math.round((sumFibre / divisor) * 10) / 10,
      estimatedCostInr: Math.round(sumCost / divisor),
      customLocalCost: Math.round((sumCustomCost / divisor) * 100) / 100,
    },
  }
}

/**
 * Computes nutritional & optional cost differences when swapping from originalMeal to replacementMeal.
 */
export function calculateSwapDiff(originalMeal, replacementMeal) {
  if (!originalMeal || !replacementMeal) return null
  const round1 = (n) => Math.round(n * 10) / 10
  const hasBothInr =
    originalMeal.estimatedCostInr != null &&
    replacementMeal.estimatedCostInr != null

  return {
    calories: Math.round(replacementMeal.calories - originalMeal.calories),
    protein: round1(replacementMeal.protein - originalMeal.protein),
    carbs: round1(replacementMeal.carbs - originalMeal.carbs),
    fat: round1(replacementMeal.fat - originalMeal.fat),
    fibre: round1((replacementMeal.fibre || 0) - (originalMeal.fibre || 0)),
    costInr: hasBothInr
      ? Math.round(replacementMeal.estimatedCostInr - originalMeal.estimatedCostInr)
      : null,
  }
}

/**
 * Returns actual macro energy share percentages (4 kcal/g P & C, 9 kcal/g F),
 * rounded to sum cleanly to 100%.
 */
export function calculatePlannedMacroShares(totals) {
  if (!totals) return { proteinPct: 25, carbsPct: 45, fatPct: 30 }
  const pKcal = Number(totals.protein || 0) * 4
  const cKcal = Number(totals.carbs || 0) * 4
  const fKcal = Number(totals.fat || 0) * 9
  const totalKcal = pKcal + cKcal + fKcal
  if (totalKcal <= 0) return { proteinPct: 0, carbsPct: 0, fatPct: 0 }

  const proteinPct = Math.round((pKcal / totalKcal) * 100)
  const carbsPct = Math.round((cKcal / totalKcal) * 100)
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct)
  return { proteinPct, carbsPct, fatPct }
}
