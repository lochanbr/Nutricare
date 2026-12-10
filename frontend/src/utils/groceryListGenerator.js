import {
  DAYS_OF_WEEK,
  GROCERY_CATEGORIES,
  MEAL_SLOTS,
} from '../data/mealIngredients.js'
import { normalizeGroceryCategory } from '../data/globalMeals.js'

/**
 * Generates a deduplicated weekly grocery list from all meals in the 7-day plan,
 * summing exact recipe ingredient quantities by normalized key & unit,
 * organized into the 7 Global NutriCare categories.
 */
export function generateGroceryList(weeklyPlan, activeSlotIds = null) {
  const groupedMap = new Map()
  const slotList = activeSlotIds
    ? MEAL_SLOTS.filter((s) => activeSlotIds.includes(s.id))
    : MEAL_SLOTS

  for (const day of DAYS_OF_WEEK) {
    const dayMeals = weeklyPlan?.[day]
    if (!dayMeals) continue

    for (const slot of slotList) {
      const meal = dayMeals[slot.id]
      if (!meal || !Array.isArray(meal.ingredients)) continue

      for (const ing of meal.ingredients) {
        const unit = String(ing.unit || '').trim().toLowerCase()
        const normKey = `${ing.id || ing.name.toLowerCase()}__${unit}`
        const category = GROCERY_CATEGORIES.includes(ing.category)
          ? ing.category
          : normalizeGroceryCategory(ing.category)

        if (groupedMap.has(normKey)) {
          const existing = groupedMap.get(normKey)
          existing.quantity =
            Math.round((existing.quantity + Number(ing.quantity || 0)) * 10) / 10
          existing.mealCount += 1
        } else {
          groupedMap.set(normKey, {
            id: normKey,
            name: ing.name,
            category,
            quantity: Number(ing.quantity || 0),
            unit: ing.unit || '',
            purchased: false,
            isCustom: false,
            mealCount: 1,
          })
        }
      }
    }
  }

  return Array.from(groupedMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  )
}

/**
 * Adds ingredients from a single meal directly into an existing grocery list,
 * merging quantities for any matching ingredient key + unit.
 */
export function addMealIngredientsToGroceryList(existingItems, meal) {
  if (!meal || !Array.isArray(meal.ingredients)) return existingItems || []
  const map = new Map((existingItems || []).map((item) => [item.id, { ...item }]))

  for (const ing of meal.ingredients) {
    const unit = String(ing.unit || '').trim().toLowerCase()
    const normKey = `${ing.id || ing.name.toLowerCase()}__${unit}`
    const category = GROCERY_CATEGORIES.includes(ing.category)
      ? ing.category
      : normalizeGroceryCategory(ing.category)

    if (map.has(normKey)) {
      const existing = map.get(normKey)
      existing.quantity =
        Math.round((Number(existing.quantity || 0) + Number(ing.quantity || 0)) * 10) / 10
      existing.mealCount = (existing.mealCount || 0) + 1
    } else {
      map.set(normKey, {
        id: normKey,
        name: ing.name,
        category,
        quantity: Number(ing.quantity || 0),
        unit: ing.unit || '',
        purchased: false,
        isCustom: false,
        mealCount: 1,
      })
    }
  }

  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name))
}

/**
 * Organizes grocery items into the 7 standard Global categories.
 */
export function groupGroceryItemsByCategory(items) {
  return GROCERY_CATEGORIES.map((category) => ({
    category,
    items: items.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0)
}
