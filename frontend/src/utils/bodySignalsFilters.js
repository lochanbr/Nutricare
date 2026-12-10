import { BODY_AREAS, NUTRIENTS } from '../data/bodySignalsData.js'

/**
 * Filters a nutrient's food sources by active dietary/accessibility filter IDs.
 * Requires every active filter tag to be present on the food source.
 */
export function filterFoodSources(foodSources = [], activeFilters = []) {
  if (!activeFilters || activeFilters.length === 0) {
    return foodSources
  }
  return foodSources.filter((food) =>
    activeFilters.every((filterId) => food.tags.includes(filterId)),
  )
}

/**
 * Collects unique filtered food sources across all nutrients linked to a body area.
 */
export function getBodyAreaFoodSources(bodyArea, activeFilters = []) {
  if (!bodyArea) return []
  const seen = new Set()
  const results = []

  for (const nutrientId of bodyArea.nutrientIds) {
    const nutrient = NUTRIENTS[nutrientId]
    if (!nutrient) continue
    const matching = filterFoodSources(nutrient.foodSources, activeFilters)
    for (const food of matching) {
      if (!seen.has(food.name)) {
        seen.add(food.name)
        results.push({
          ...food,
          nutrientName: nutrient.name,
          nutrientId: nutrient.id,
        })
      }
    }
  }

  return results
}

/**
 * Returns all body area objects supported by a given nutrient ID.
 */
export function getBodyAreasForNutrient(nutrientId) {
  return BODY_AREAS.filter((area) => area.nutrientIds.includes(nutrientId))
}
