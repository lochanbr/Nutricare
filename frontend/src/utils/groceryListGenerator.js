import {
  DAYS_OF_WEEK,
  GROCERY_CATEGORIES,
  MEAL_SLOTS,
} from '../data/mealIngredients.js'

/**
 * Generates a deduplicated weekly grocery list from all meals in the 7-day plan,
 * summing exact recipe ingredient quantities by normalized key & unit.
 */
export function generateGroceryList(weeklyPlan) {
  const groupedMap = new Map()

  for (const day of DAYS_OF_WEEK) {
    const dayMeals = weeklyPlan?.[day]
    if (!dayMeals) continue

    for (const slot of MEAL_SLOTS) {
      const meal = dayMeals[slot.id]
      if (!meal || !Array.isArray(meal.ingredients)) continue

      for (const ing of meal.ingredients) {
        const unit = String(ing.unit || '').trim().toLowerCase()
        const normKey = `${ing.id || ing.name.toLowerCase()}__${unit}`
        const category = GROCERY_CATEGORIES.includes(ing.category)
          ? ing.category
          : 'Other essentials'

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
 * Organizes grocery items into the 8 standard categories, preserving category order.
 */
export function groupGroceryItemsByCategory(items) {
  return GROCERY_CATEGORIES.map((category) => ({
    category,
    items: items.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0)
}
