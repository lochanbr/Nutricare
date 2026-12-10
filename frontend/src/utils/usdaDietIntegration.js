import { GROCERY_CATEGORIES } from '../data/mealIngredients.js'
import { FOOD_CATEGORIES } from '../services/nutrition/nutritionConstants.js'
import { calculateScaledNutrients } from '../services/nutrition/portionCalculator.js'

const USDA_TO_GROCERY_CATEGORY = Object.freeze({
  [FOOD_CATEGORIES.VEGETABLES]: 'Vegetables',
  [FOOD_CATEGORIES.FRUITS]: 'Fruits',
  [FOOD_CATEGORIES.GRAINS_CEREALS]: 'Grains',
  [FOOD_CATEGORIES.RICE_MILLETS]: 'Grains',
  [FOOD_CATEGORIES.PULSES_LEGUMES]: 'Protein Sources',
  [FOOD_CATEGORIES.NUTS_SEEDS]: 'Protein Sources',
  [FOOD_CATEGORIES.FISH_SEAFOOD]: 'Protein Sources',
  [FOOD_CATEGORIES.POULTRY_MEAT]: 'Protein Sources',
  [FOOD_CATEGORIES.DAIRY_EGGS]: 'Dairy and Alternatives',
  [FOOD_CATEGORIES.HERBS_SPICES_OTHER]: 'Herbs and Spices',
  [FOOD_CATEGORIES.OILS_FATS]: 'Other Ingredients',
})

/**
 * Map a curated USDA nutrition category onto one of NutriCare's 7 GroceryChecklist categories.
 */
export function mapUsdaCategoryToGroceryCategory(usdaCategory) {
  const mapped = USDA_TO_GROCERY_CATEGORY[usdaCategory]
  return GROCERY_CATEGORIES.includes(mapped) ? mapped : 'Other Ingredients'
}

/**
 * Add or accumulate an individual USDA food in the Diet Planner grocery checklist
 * without modifying recipe items or introducing duplicate entries.
 */
export function mergeUsdaFoodIntoGroceryList(existingItems, food, amountGrams = 100) {
  if (!food || !Number.isInteger(food.fdcId)) return existingItems || []
  const grams = Number(amountGrams)
  if (!Number.isFinite(grams) || grams <= 0) return existingItems || []

  const roundedGrams = Math.round(grams * 10) / 10
  const itemKey = `usda:${food.fdcId}__g`
  const category = mapUsdaCategoryToGroceryCategory(food.category)

  const list = Array.isArray(existingItems) ? existingItems.map((item) => ({ ...item })) : []
  const existingIndex = list.findIndex((item) => item.id === itemKey)

  if (existingIndex >= 0) {
    const existing = list[existingIndex]
    list[existingIndex] = {
      ...existing,
      quantity: Math.round((Number(existing.quantity || 0) + roundedGrams) * 10) / 10,
      purchased: false,
      usdaId: food.id,
      usdaFdcId: food.fdcId,
      nutrientSource: food.source,
      attribution: food.attribution,
    }
    return list
  }

  return [
    ...list,
    {
      id: itemKey,
      name: food.name,
      category,
      quantity: roundedGrams,
      unit: 'g',
      purchased: false,
      isCustom: true,
      usdaId: food.id,
      usdaFdcId: food.fdcId,
      nutrientSource: food.source,
      attribution: food.attribution,
    },
  ]
}

/**
 * Construct a compatible daily food-log entry for an individual USDA ingredient/food
 * preserving USDA ID, source attribution, serving grams, and explicit unavailable nutrients list.
 */
export function buildUsdaFoodLogEntry({
  food,
  scaledResult,
  dateKey,
  slotId = 'usda_food',
}) {
  if (!food || !scaledResult || !scaledResult.nutrients || !dateKey) {
    throw new TypeError('Valid food, scaledResult, and dateKey are required.')
  }

  const nutrients = scaledResult.nutrients
  const unavailableNutrients = Object.entries(nutrients)
    .filter(([, val]) => val === null)
    .map(([key]) => key)

  return {
    id: `usda-log-${food.fdcId}-${dateKey}-${slotId}`,
    entryType: 'usda_food',
    dateKey,
    slotId,
    mealId: food.id,
    usdaFdcId: food.fdcId,
    nutrientSource: food.source,
    dataType: food.dataType,
    attribution: food.attribution,
    amountGrams: scaledResult.amountGrams,
    name: `${food.name} (${scaledResult.amountGrams} g)`,
    baseFoodName: food.name,
    calories: nutrients.energyKcal !== null ? Math.round(nutrients.energyKcal) : 0,
    protein: nutrients.proteinG !== null ? Math.round(nutrients.proteinG * 10) / 10 : 0,
    carbs: nutrients.carbsG !== null ? Math.round(nutrients.carbsG * 10) / 10 : 0,
    fat: nutrients.fatG !== null ? Math.round(nutrients.fatG * 10) / 10 : 0,
    fibre: nutrients.fibreG !== null ? Math.round(nutrients.fibreG * 10) / 10 : 0,
    scaledNutrients: nutrients,
    unavailableNutrients,
    timestamp: new Date().toISOString(),
  }
}

/**
 * Insert or merge a USDA food log entry by (dateKey, slotId, mealId) to prevent duplicates
 * and keep macro sums mathematically consistent via `calculateScaledNutrients`.
 */
export function upsertUsdaFoodLogEntries(existingEntries, food, scaledResult, options = {}) {
  const { dateKey, slotId = 'usda_food' } = options
  const entries = Array.isArray(existingEntries) ? existingEntries : []

  const matchIndex = entries.findIndex(
    (entry) =>
      entry.entryType === 'usda_food' &&
      entry.dateKey === dateKey &&
      entry.slotId === slotId &&
      entry.mealId === food.id,
  )

  if (matchIndex >= 0) {
    const existing = entries[matchIndex]
    const combinedGrams = Math.round((Number(existing.amountGrams || 0) + scaledResult.amountGrams) * 100) / 100
    const combinedScaled = calculateScaledNutrients(food, combinedGrams)
    const updatedEntry = buildUsdaFoodLogEntry({
      food,
      scaledResult: combinedScaled,
      dateKey,
      slotId,
    })
    const next = [...entries]
    next[matchIndex] = updatedEntry
    return { entries: next, entry: updatedEntry, merged: true }
  }

  const createdEntry = buildUsdaFoodLogEntry({
    food,
    scaledResult,
    dateKey,
    slotId,
  })
  return {
    entries: [createdEntry, ...entries],
    entry: createdEntry,
    merged: false,
  }
}
