import { DAYS_OF_WEEK, MEAL_SLOTS } from '../data/mealIngredients.js'

/**
 * Sums daily nutrition & illustrative cost across the four meal slots.
 */
export function calculateDailyTotals(dayMeals) {
  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fibre: 0,
    estimatedCostInr: 0,
    mealCount: 0,
  }

  if (!dayMeals) return totals

  for (const slot of MEAL_SLOTS) {
    const meal = dayMeals[slot.id]
    if (!meal) continue
    totals.calories += Number(meal.calories || 0)
    totals.protein += Number(meal.protein || 0)
    totals.carbs += Number(meal.carbs || 0)
    totals.fat += Number(meal.fat || 0)
    totals.fibre += Number(meal.fibre || 0)
    totals.estimatedCostInr += Number(meal.estimatedCostInr || 0)
    totals.mealCount += 1
  }

  return {
    calories: Math.round(totals.calories),
    protein: Math.round(totals.protein * 10) / 10,
    carbs: Math.round(totals.carbs * 10) / 10,
    fat: Math.round(totals.fat * 10) / 10,
    fibre: Math.round(totals.fibre * 10) / 10,
    estimatedCostInr: Math.round(totals.estimatedCostInr),
    mealCount: totals.mealCount,
  }
}

/**
 * Calculates weekly totals and daily averages across Monday–Sunday.
 */
export function calculateWeeklyNutritionSummary(weeklyPlan) {
  if (!weeklyPlan) return null
  let sumCal = 0
  let sumProt = 0
  let sumCarbs = 0
  let sumFat = 0
  let sumFibre = 0
  let sumCost = 0
  let activeDays = 0

  for (const day of DAYS_OF_WEEK) {
    const dayTotals = calculateDailyTotals(weeklyPlan[day])
    if (dayTotals.mealCount > 0) {
      activeDays += 1
      sumCal += dayTotals.calories
      sumProt += dayTotals.protein
      sumCarbs += dayTotals.carbs
      sumFat += dayTotals.fat
      sumFibre += dayTotals.fibre
      sumCost += dayTotals.estimatedCostInr
    }
  }

  const divisor = Math.max(1, activeDays)
  return {
    totalWeeklyCostInr: Math.round(sumCost),
    averageDaily: {
      calories: Math.round(sumCal / divisor),
      protein: Math.round((sumProt / divisor) * 10) / 10,
      carbs: Math.round((sumCarbs / divisor) * 10) / 10,
      fat: Math.round((sumFat / divisor) * 10) / 10,
      fibre: Math.round((sumFibre / divisor) * 10) / 10,
      estimatedCostInr: Math.round(sumCost / divisor),
    },
  }
}

/**
 * Computes nutritional & cost differences when swapping from originalMeal to replacementMeal.
 */
export function calculateSwapDiff(originalMeal, replacementMeal) {
  if (!originalMeal || !replacementMeal) return null
  const round1 = (n) => Math.round(n * 10) / 10

  return {
    calories: Math.round(replacementMeal.calories - originalMeal.calories),
    protein: round1(replacementMeal.protein - originalMeal.protein),
    carbs: round1(replacementMeal.carbs - originalMeal.carbs),
    fat: round1(replacementMeal.fat - originalMeal.fat),
    fibre: round1((replacementMeal.fibre || 0) - (originalMeal.fibre || 0)),
    costInr: Math.round(
      replacementMeal.estimatedCostInr - originalMeal.estimatedCostInr,
    ),
  }
}

/**
 * Computes macronutrient calorie share from planned daily totals (4/4/9 kcal/g).
 */
export function calculatePlannedMacroShares(totals) {
  if (!totals) return { proteinPct: 0, carbsPct: 0, fatPct: 0 }
  const pKcal = totals.protein * 4
  const cKcal = totals.carbs * 4
  const fKcal = totals.fat * 9
  const total = pKcal + cKcal + fKcal
  if (total <= 0) return { proteinPct: 0, carbsPct: 0, fatPct: 0 }

  const proteinPct = Math.round((pKcal / total) * 100)
  const carbsPct = Math.round((cKcal / total) * 100)
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct)
  return { proteinPct, carbsPct, fatPct }
}
