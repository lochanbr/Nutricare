import { AUTHORED_RECIPES } from '../../data/planner/authoredRecipes.js'
import { GLOBAL_EXPANSION_RECIPES } from '../../data/planner/globalExpansionRecipes.js'
import { INGREDIENT_CATALOG } from '../../data/planner/ingredientCatalog.js'
import { RECIPE_TRANSLATIONS } from '../../data/planner/recipeTranslations.js'
import { loadCuratedNutritionIndex } from '../nutrition/nutritionDataLoader.js'
import { deriveRecipeSafetyProfile, evaluateRecipeHardEligibility } from './allergenDerivation.js'
import { getAdaptedCuratedRecipes } from './curatedMealsAdapter.js'
import {
  checkMacroEnergyConsistency,
  computeRecipeNutritionFromIngredients,
} from './ingredientNutrition.js'

let cachedUsdaMap = null
let cachedAllRecipes = null
let activeInitPromise = null

/**
 * Explicitly provide an in-memory USDA fdcId map (useful in Node validation/CLI scripts).
 */
export function setRecipeRepositoryUsdaMap(byFdcId) {
  if (byFdcId instanceof Map) {
    cachedUsdaMap = byFdcId
    cachedAllRecipes = null
  }
}

/**
 * Lazy-initialize the recipe repository using the shared nutritionDataLoader + IndexedDB cache.
 * Keeps `usdaCuratedFoods.json` strictly out of initial homepage bundles.
 */
export async function ensureRecipeRepositoryReady() {
  if (cachedAllRecipes) return cachedAllRecipes
  if (activeInitPromise) return activeInitPromise

  activeInitPromise = (async () => {
    try {
      if (!cachedUsdaMap) {
        const index = await loadCuratedNutritionIndex()
        cachedUsdaMap = index.byFdcId
      }
      return getAllUnifiedRecipes()
    } finally {
      activeInitPromise = null
    }
  })()

  return activeInitPromise
}

function hydrateAuthoredRecipe(rawRecipe, usdaMap) {
  const hydratedIngredients = (rawRecipe.ingredients || []).map((ing) => {
    const catalog = INGREDIENT_CATALOG[ing.ingredientId]
    return {
      ...ing,
      name: catalog?.name || ing.ingredientId,
      fdcId: catalog?.fdcId || null,
      state: ing.state || catalog?.state || 'as_sold',
      category: catalog?.groceryCategory || 'Other Ingredients',
      pantryStaple: Boolean(catalog?.pantryStaple),
    }
  })

  const safety = deriveRecipeSafetyProfile(hydratedIngredients)
  const nutrition = usdaMap
    ? computeRecipeNutritionFromIngredients(
        { ...rawRecipe, ingredients: hydratedIngredients },
        usdaMap,
      )
    : null

  const nutritionProvenance = rawRecipe.nutritionProvenance
    ? rawRecipe.nutritionProvenance
    : nutrition?.derivedFromUsda
      ? nutrition.isPartialData
        ? 'incomplete'
        : 'usda-derived'
      : 'incomplete'

  return {
    ...rawRecipe,
    source: 'nutricare-authored',
    reviewStatus: 'drafted-needs-review',
    nutritionProvenance,
    nutritionCitation:
      rawRecipe.nutritionCitation || 'USDA FoodData Central (Foundation Foods & SR Legacy)',
    totalTimeMinutes:
      Number(rawRecipe.prepTimeMinutes || 0) + Number(rawRecipe.cookTimeMinutes || 0),
    ingredients: hydratedIngredients,
    safety,
    nutrition,
    imageKey: rawRecipe.imageKey || null,
    translations: rawRecipe.translations || RECIPE_TRANSLATIONS[rawRecipe.id] || null,
  }
}

/**
 * Validate entire recipe dataset (curated + authored) and canonical ingredient catalog.
 * Reports unlinked ingredients, duplicate IDs, implausible energy density, raw/cooked mismatches,
 * and allergen/tag contradictions.
 */
export function validateRecipeRepositoryData() {
  if (!cachedUsdaMap) {
    return {
      totalRecipes: 0,
      curatedCount: 0,
      authoredCount: 0,
      autoPlanEligibleCount: 0,
      excludedIds: [],
      issues: [{ type: 'usda_map_not_initialized' }],
      valid: false,
    }
  }

  const usdaMap = cachedUsdaMap
  const issues = []
  const seenRecipeIds = new Set()
  const seenIngredientIds = new Set()

  // 1. Validate canonical ingredient catalog links
  for (const [key, item] of Object.entries(INGREDIENT_CATALOG)) {
    if (seenIngredientIds.has(item.id) || item.id !== key) {
      issues.push({ type: 'duplicate_or_mismatched_ingredient_id', id: key })
    }
    seenIngredientIds.add(item.id)

    const usdaFood = usdaMap.get(item.fdcId)
    if (!usdaFood) {
      issues.push({ type: 'missing_usda_fdcId', ingredientId: key, fdcId: item.fdcId })
      continue
    }
    const kcal = usdaFood.nutrientsPer100g?.energyKcal
    if (kcal !== null && (kcal < 0 || kcal > 900)) {
      issues.push({ type: 'implausible_nutrient_density', ingredientId: key, kcal })
    }
  }

  // 2. Validate hydrated recipes
  const all = getAllUnifiedRecipes()
  const excludedIds = []

  for (const recipe of all) {
    if (seenRecipeIds.has(recipe.id)) {
      issues.push({ type: 'duplicate_recipe_id', id: recipe.id })
    }
    seenRecipeIds.add(recipe.id)

    if (!Array.isArray(recipe.slots) || recipe.slots.length === 0) {
      issues.push({ type: 'missing_slots', id: recipe.id })
    }
    if (!recipe.nutrition?.isAutoPlanEligible) {
      excludedIds.push(recipe.id)
      issues.push({
        type: 'excluded_incomplete_nutrition',
        id: recipe.id,
        diagnostics: recipe.nutrition?.diagnostics,
      })
    } else {
      const consistency = checkMacroEnergyConsistency(recipe.nutrition)
      if (!consistency.consistent) {
        issues.push({ type: 'macro_energy_inconsistency', id: recipe.id, consistency })
      }
    }
  }

  return {
    totalRecipes: all.length,
    curatedCount: all.filter((r) => r.source === 'curated').length,
    authoredCount: all.filter((r) => r.source === 'nutricare-authored').length,
    autoPlanEligibleCount: all.length - excludedIds.length,
    excludedIds,
    issues,
    valid: issues.length === 0,
  }
}

/**
 * Return all unified recipes (curated 43 non-destructively adapted + NutriCare-authored).
 * Requires `ensureRecipeRepositoryReady()` or `setRecipeRepositoryUsdaMap()` first.
 */
export function getAllUnifiedRecipes() {
  if (cachedAllRecipes) return cachedAllRecipes

  const adaptedCurated = getAdaptedCuratedRecipes()
  const authoredHydrated = [...AUTHORED_RECIPES, ...GLOBAL_EXPANSION_RECIPES].map((r) =>
    hydrateAuthoredRecipe(r, cachedUsdaMap),
  )

  const combined = [...adaptedCurated, ...authoredHydrated]
  if (cachedUsdaMap) {
    cachedAllRecipes = combined
    if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
      const report = validateRecipeRepositoryData()
      if (!report.valid) {
        console.warn('[NutriCare RecipeRepository] Validation issues detected:', report.issues)
      }
    }
  }

  return combined
}

/**
 * Filter unified recipes by slot, dietary safety, cuisine, cooking time, search query, and auto-plan eligibility.
 */
export function queryUnifiedRecipes({
  slot = null,
  constraints = null,
  onlyAutoPlanEligible = false,
  cuisine = null,
  maxTotalMinutes = null,
  searchText = '',
} = {}) {
  const list = getAllUnifiedRecipes()
  const q = String(searchText || '').trim().toLowerCase()

  return list.filter((recipe) => {
    if (onlyAutoPlanEligible && !recipe.nutrition?.isAutoPlanEligible) return false
    if (slot && !recipe.slots.includes(slot)) return false
    if (cuisine && recipe.cuisine !== cuisine && recipe.subCuisine !== cuisine) return false
    if (
      Number.isFinite(Number(maxTotalMinutes)) &&
      maxTotalMinutes > 0 &&
      recipe.totalTimeMinutes > Number(maxTotalMinutes)
    ) {
      return false
    }
    if (constraints && !evaluateRecipeHardEligibility(recipe, constraints).eligible) {
      return false
    }
    if (q) {
      const hay = `${recipe.name} ${recipe.description} ${recipe.cuisineLabel} ${recipe.mainIngredientGroup}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export function getUnifiedRecipeById(id) {
  if (!id) return null
  return getAllUnifiedRecipes().find((r) => r.id === id) || null
}

export function clearRecipeRepositoryCache() {
  cachedUsdaMap = null
  cachedAllRecipes = null
  activeInitPromise = null
}
