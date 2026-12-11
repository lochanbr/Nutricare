/**
 * Automated Phase 1 Validation Safety Net for NutriCare Smart Diet Planner.
 * Validates recipe schema, nutrition provenance, duplicate recipes, image integrity,
 * and 196-country cuisine coverage cleanly in both Node CLI and Vitest.
 */

import { CANONICAL_NUTRIENT_KEYS } from '../nutrition/nutritionConstants.js'

export const VALID_NUTRITION_PROVENANCE = Object.freeze([
  'usda-derived',
  'other-sourced',
  'estimated',
  'incomplete',
])

const VALID_INGREDIENT_UNITS = new Set([
  'g',
  'gram',
  'grams',
  'kg',
  'ml',
  'l',
  'pc',
  'pcs',
  'slice',
  'slices',
  'tsp',
  'tbsp',
  'cup',
  'cups',
])

export function normalizeRecipeName(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function buildIngredientSignature(recipe) {
  return (recipe.ingredients || [])
    .map((ing) => `${ing.ingredientId || normalizeRecipeName(ing.name)}:${Number(ing.quantity) || 0}:${String(ing.unit || '').toLowerCase()}`)
    .sort()
    .join('|')
}

export function deriveNutritionProvenance(recipe) {
  if (recipe?.nutritionProvenance && VALID_NUTRITION_PROVENANCE.includes(recipe.nutritionProvenance)) {
    return recipe.nutritionProvenance
  }
  if (recipe?.nutrition?.derivedFromUsda) {
    return recipe.nutrition.isPartialData ? 'incomplete' : 'usda-derived'
  }
  if (recipe?.source === 'curated') {
    return 'estimated'
  }
  return 'incomplete'
}

export function validateRecipeCollection(recipes = [], { ingredientCatalog = {}, usdaByFdcId = null } = {}) {
  const issues = []
  const warnings = []
  const seenIds = new Set()
  const nameRegistry = new Map()
  const sigRegistry = new Map()
  const singleStepIds = []
  const provenanceCounts = {
    'usda-derived': 0,
    'other-sourced': 0,
    estimated: 0,
    incomplete: 0,
    missing_explicit_field: 0,
  }

  for (const recipe of recipes) {
    const id = recipe?.id
    if (!id || typeof id !== 'string') {
      issues.push({ type: 'missing_recipe_id', id: String(id) })
      continue
    }
    if (seenIds.has(id)) {
      issues.push({ type: 'duplicate_recipe_id', id })
    }
    seenIds.add(id)

    if (!recipe.name || !String(recipe.name).trim()) {
      issues.push({ type: 'missing_name', id })
    }
    if (!recipe.description || !String(recipe.description).trim()) {
      issues.push({ type: 'missing_description', id })
    }
    if (!recipe.cuisine || !String(recipe.cuisine).trim()) {
      issues.push({ type: 'missing_cuisine', id })
    }
    if (!Array.isArray(recipe.countryCodes) || recipe.countryCodes.length === 0) {
      issues.push({ type: 'missing_country_codes', id })
    }
    if (!Array.isArray(recipe.slots) || recipe.slots.length === 0) {
      issues.push({ type: 'missing_slots', id })
    }
    if (!recipe.portionDescription || !String(recipe.portionDescription).trim()) {
      issues.push({ type: 'missing_serving_size', id })
    }

    const prep = Number(recipe.prepTimeMinutes)
    const cook = Number(recipe.cookTimeMinutes)
    const total = Number(recipe.totalTimeMinutes)
    if (
      Number.isNaN(prep) ||
      Number.isNaN(cook) ||
      Number.isNaN(total) ||
      prep < 0 ||
      cook < 0 ||
      total < prep ||
      total < cook
    ) {
      issues.push({ type: 'invalid_time_metadata', id, prep, cook, total })
    }

    if (!Array.isArray(recipe.steps) || recipe.steps.length === 0) {
      issues.push({ type: 'missing_steps', id })
    } else if (recipe.steps.length === 1) {
      singleStepIds.push(id)
      warnings.push({ type: 'single_step_instruction', id })
    }

    if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
      issues.push({ type: 'missing_ingredients', id })
    } else {
      for (const ing of recipe.ingredients) {
        const qty = Number(ing.quantity)
        const unit = String(ing.unit || '').trim().toLowerCase()
        if (!Number.isFinite(qty) || qty <= 0) {
          issues.push({ type: 'non_positive_ingredient_quantity', id, ingredient: ing.name || ing.ingredientId })
        }
        if (!unit || !VALID_INGREDIENT_UNITS.has(unit)) {
          issues.push({ type: 'invalid_ingredient_unit', id, ingredient: ing.name || ing.ingredientId, unit })
        }
        if (recipe.source === 'nutricare-authored') {
          const catEntry = ingredientCatalog[ing.ingredientId]
          if (!catEntry) {
            issues.push({ type: 'unknown_ingredient_catalog_ref', id, ingredientId: ing.ingredientId })
          } else if (usdaByFdcId instanceof Map && !usdaByFdcId.get(catEntry.fdcId)) {
            issues.push({ type: 'missing_usda_record', id, ingredientId: ing.ingredientId, fdcId: catEntry.fdcId })
          }
        }
      }
    }

    if (!recipe.safety || !Array.isArray(recipe.safety.derivedAllergens) || !recipe.safety.compatibleDiets) {
      issues.push({ type: 'missing_safety_profile', id })
    }

    // Provenance validation: estimated nutrition must NEVER claim derivedFromUsda: true
    if (!recipe.nutritionProvenance) {
      provenanceCounts.missing_explicit_field += 1
    }
    const prov = deriveNutritionProvenance(recipe)
    if (!VALID_NUTRITION_PROVENANCE.includes(prov)) {
      issues.push({ type: 'invalid_nutrition_provenance', id, nutritionProvenance: recipe.nutritionProvenance })
    } else {
      provenanceCounts[prov] = (provenanceCounts[prov] || 0) + 1
    }
    if ((prov === 'estimated' || prov === 'other-sourced') && recipe.nutrition?.derivedFromUsda === true) {
      issues.push({ type: 'estimated_marked_as_usda_verified', id })
    }
    if (prov === 'estimated') {
      const perServing = recipe.nutrition?.perServingRaw || {}
      const missingMicrosCoercedToZero = ['saturatedFatG', 'sodiumMg', 'ironMg', 'calciumMg', 'potassiumMg', 'vitaminCMg', 'vitaminDUg', 'folateUg']
        .filter((k) => recipe.nutrition?.completeness?.[k]?.status === 'unknown' && perServing[k] === 0)
      if (missingMicrosCoercedToZero.length > 0) {
        issues.push({ type: 'null_coerced_to_zero', id, fields: missingMicrosCoercedToZero })
      }
    }
    // Check all canonical nutrient completeness flags preserve nulls
    for (const key of CANONICAL_NUTRIENT_KEYS) {
      const val = recipe.nutrition?.perServingRaw?.[key]
      const comp = recipe.nutrition?.completeness?.[key]?.status
      if (comp === 'unknown' && val !== null && val !== undefined) {
        issues.push({ type: 'unknown_nutrient_has_numeric_value', id, key, val })
      }
    }

    // Duplicate normalized name + ingredient signature check
    const normName = normalizeRecipeName(recipe.name)
    const ingSig = buildIngredientSignature(recipe)
    if (nameRegistry.has(normName)) {
      const existing = nameRegistry.get(normName)
      if (existing.ingSig === ingSig) {
        issues.push({ type: 'duplicate_normalized_recipe', id, duplicateOf: existing.id })
      }
    } else {
      nameRegistry.set(normName, { id, ingSig })
    }
    const comboKey = `${normName}::${ingSig}`
    if (sigRegistry.has(comboKey)) {
      issues.push({ type: 'duplicate_recipe_signature', id, duplicateOf: sigRegistry.get(comboKey) })
    } else {
      sigRegistry.set(comboKey, id)
    }
  }

  return {
    totalRecipes: recipes.length,
    issues,
    warnings,
    singleStepCount: singleStepIds.length,
    singleStepIds,
    provenanceCounts,
    valid: issues.length === 0,
  }
}

export function validateImageSystemIntegrity({
  recipes = [],
  imageAuditMap = {},
  mealImagesKeys = [],
  resolveImageFn = null,
  md5ByFilename = {},
  allowedMd5DuplicateGroups = [],
} = {}) {
  const issues = []
  const recipeIds = new Set(recipes.map((r) => r.id))
  const mealImageSet = new Set(mealImagesKeys)
  const allowSet = new Set(allowedMd5DuplicateGroups.map((g) => [...g].sort().join('|')))

  // 1. Audit entries must map to existing asset key, existing primaryRecipeId, and valid licence
  const orphanAuditEntries = []
  for (const [imageKey, entry] of Object.entries(imageAuditMap)) {
    if (!mealImageSet.has(imageKey)) {
      issues.push({ type: 'audit_missing_meal_image_key', imageKey })
    }
    if (!entry?.primaryRecipeId || !recipeIds.has(entry.primaryRecipeId)) {
      orphanAuditEntries.push({ imageKey, primaryRecipeId: entry?.primaryRecipeId || null })
      issues.push({
        type: 'orphaned_primary_recipe_id',
        imageKey,
        primaryRecipeId: entry?.primaryRecipeId || null,
      })
    }
    if (!entry?.licence || !entry?.source) {
      issues.push({ type: 'missing_image_attribution', imageKey })
    }
  }

  // 2. Duplicate MD5 check across physical image files
  const byMd5 = new Map()
  for (const [filename, md5] of Object.entries(md5ByFilename)) {
    if (!byMd5.has(md5)) byMd5.set(md5, [])
    byMd5.get(md5).push(filename)
  }
  const duplicateMd5Groups = []
  for (const [md5, files] of byMd5.entries()) {
    if (files.length > 1) {
      const sortedKey = [...files].sort().join('|')
      duplicateMd5Groups.push({ md5, files })
      if (!allowSet.has(sortedKey)) {
        issues.push({ type: 'duplicate_image_md5', md5, files })
      }
    }
  }

  // 3. Recipe image resolution check
  let verifiedPhotoCount = 0
  let fallbackCount = 0
  for (const recipe of recipes) {
    if (recipe.imageKey && !mealImageSet.has(recipe.imageKey)) {
      issues.push({ type: 'broken_recipe_image_key', id: recipe.id, imageKey: recipe.imageKey })
    }
    if (typeof resolveImageFn === 'function') {
      const resolved = resolveImageFn(recipe)
      if (resolved?.src && !resolved?.isFallback) {
        verifiedPhotoCount += 1
      } else if (resolved?.isFallback && resolved?.src === null) {
        fallbackCount += 1
      } else {
        issues.push({ type: 'invalid_image_fallback_contract', id: recipe.id, resolved })
      }
    }
  }

  return {
    auditEntryCount: Object.keys(imageAuditMap).length,
    orphanAuditEntries,
    duplicateMd5Groups,
    verifiedPhotoCount,
    fallbackCount,
    issues,
    valid: issues.length === 0,
  }
}

export function validateCountryCoverage(worldCountries = [], resolverFn) {
  const issues = []
  const layerCounts = { explicit: 0, regional: 0, fallback: 0, unknown: 0 }
  const fallbackCountries = []

  for (const country of worldCountries) {
    const res = resolverFn(country.code, '')
    if (
      !res ||
      !Array.isArray(res.primaryCuisines) ||
      res.primaryCuisines.length === 0 ||
      !res.reason
    ) {
      issues.push({ type: 'incomplete_country_affinity', code: country.code, name: country.name })
      continue
    }
    const layer = res.layer || (res.isFallback ? 'fallback' : res.isCountrySupported ? 'explicit' : 'unknown')
    layerCounts[layer] = (layerCounts[layer] || 0) + 1
    if (layer === 'fallback' || res.isFallback) {
      fallbackCountries.push(country.code)
    }
  }

  return {
    totalCountries: worldCountries.length,
    layerCounts,
    fallbackCount: fallbackCountries.length,
    fallbackCountries,
    issues,
    valid: issues.length === 0 && fallbackCountries.length === 0,
  }
}
