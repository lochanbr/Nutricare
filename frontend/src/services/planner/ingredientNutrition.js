import { getCanonicalIngredient } from '../../data/planner/ingredientCatalog.js'
import { CANONICAL_NUTRIENT_KEYS } from '../nutrition/nutritionConstants.js'
import { calculateScaledNutrients } from '../nutrition/portionCalculator.js'

/**
 * Pure USDA-backed ingredient -> recipe -> meal -> day nutrition calculator.
 * Preserves UNKNOWN (`null`) strictly separately from measured `0`, tracks per-nutrient
 * energy/mass completeness fractions, and rejects auto-planning for recipes lacking energy/macros.
 */

const UNIT_CONVERSION_TO_GRAMS = Object.freeze({
  g: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  // Liquid & dry oil conversions only when unambiguous culinary densities exist (~0.92 g/ml oil, 1.03 g/ml milk/water)
  ml_water_milk: 1.02,
  ml_oil: 0.92,
})

const ROUNDING_DECIMALS = Object.freeze({
  energyKcal: 0,
  proteinG: 1,
  carbsG: 1,
  fatG: 1,
  saturatedFatG: 1,
  fibreG: 1,
  sodiumMg: 0,
  ironMg: 1,
  calciumMg: 0,
  potassiumMg: 0,
  vitaminCMg: 1,
  vitaminDUg: 1,
  folateUg: 0,
})

function roundDisplay(value, key) {
  if (value === null || value === undefined || !Number.isFinite(value)) return null
  const decimals = ROUNDING_DECIMALS[key] ?? 1
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

/**
 * Resolve ingredient quantity in grams without inventing unsafe volume densities.
 */
export function resolveIngredientGrams(ingredient, usdaFood = null) {
  const qty = Number(ingredient?.quantity)
  if (!Number.isFinite(qty) || qty <= 0) {
    return { grams: null, uncertainQuantity: true, reason: 'invalid_quantity' }
  }

  const unit = String(ingredient.unit || 'g').trim().toLowerCase()
  if (unit === 'g' || unit === 'gram' || unit === 'grams') {
    return { grams: qty, uncertainQuantity: false }
  }
  if (unit === 'kg') {
    return { grams: qty * 1000, uncertainQuantity: false }
  }
  if (unit === 'ml') {
    const isOil = String(ingredient.ingredientId || ingredient.name || '').toLowerCase().includes('oil')
    const factor = isOil ? UNIT_CONVERSION_TO_GRAMS.ml_oil : UNIT_CONVERSION_TO_GRAMS.ml_water_milk
    return { grams: Math.round(qty * factor * 10) / 10, uncertainQuantity: false }
  }

  // Check if USDA record provides verified portion unit matching pcs/cup/tbsp
  if (usdaFood && Array.isArray(usdaFood.portions)) {
    const match = usdaFood.portions.find((p) =>
      String(p.description || '').toLowerCase().includes(unit),
    )
    if (match && Number.isFinite(match.gramWeight) && match.gramWeight > 0) {
      return { grams: qty * match.gramWeight, uncertainQuantity: false }
    }
  }

  return { grams: null, uncertainQuantity: true, reason: `unconvertible_unit:${unit}` }
}

/**
 * Detect raw vs cooked mismatch between ingredient declaration and linked USDA food record.
 */
export function checkRawCookedAlignment(ingredient, usdaFood) {
  if (!ingredient?.state || !usdaFood?.prepState) return { aligned: true }
  const reqState = ingredient.state
  const usdaState = usdaFood.prepState

  if (reqState === 'as_sold' || usdaState === 'unspecified' || reqState === usdaState) {
    return { aligned: true }
  }
  if (reqState === 'cooked' && usdaState === 'raw') {
    return { aligned: false, mismatch: 'expected_cooked_got_raw' }
  }
  if (reqState === 'raw' && usdaState === 'cooked') {
    return { aligned: false, mismatch: 'expected_raw_got_cooked' }
  }
  return { aligned: true }
}

/**
 * Compute per-serving nutrition from structured ingredients linked to USDA foods.
 * @param {object} recipe Recipe with `.ingredients[]` and `.baseServings`
 * @param {Map<number, object>} usdaByFdcId Map<fdcId, NormalizedUsdaFood>
 */
export function computeRecipeNutritionFromIngredients(recipe, usdaByFdcId) {
  const baseServings = Math.max(1, Number(recipe?.baseServings) || 1)
  const ingredients = Array.isArray(recipe?.ingredients) ? recipe.ingredients : []

  if (ingredients.length === 0 || !(usdaByFdcId instanceof Map)) {
    return null
  }

  const rawSums = {}
  const missingByNutrient = {}
  const knownMassByNutrient = {}
  let totalResolvedMassG = 0
  let unlinkedCount = 0
  let uncertainQtyCount = 0
  let stateMismatchCount = 0
  const missingDetails = []

  for (const key of CANONICAL_NUTRIENT_KEYS) {
    rawSums[key] = 0
    missingByNutrient[key] = []
    knownMassByNutrient[key] = 0
  }

  for (const ing of ingredients) {
    const catalog = ing.ingredientId ? getCanonicalIngredient(ing.ingredientId) : null
    const fdcId = ing.fdcId ?? catalog?.fdcId
    const usdaFood = fdcId ? usdaByFdcId.get(Number(fdcId)) : null

    if (!usdaFood) {
      unlinkedCount += 1
      missingDetails.push({ ingredient: ing.name, reason: 'missing_usda_record' })
      continue
    }

    const stateCheck = checkRawCookedAlignment(ing, usdaFood)
    if (!stateCheck.aligned) {
      stateMismatchCount += 1
      missingDetails.push({ ingredient: ing.name, reason: stateCheck.mismatch })
    }

    const gramResolution = resolveIngredientGrams(ing, usdaFood)
    if (gramResolution.uncertainQuantity || !gramResolution.grams) {
      uncertainQtyCount += 1
      missingDetails.push({ ingredient: ing.name, reason: gramResolution.reason })
      continue
    }

    const scaled = calculateScaledNutrients(usdaFood, gramResolution.grams)
    totalResolvedMassG += gramResolution.grams

    for (const key of CANONICAL_NUTRIENT_KEYS) {
      const val = scaled.nutrients[key]
      if (val === null || val === undefined) {
        missingByNutrient[key].push(ing.name || catalog?.name || String(fdcId))
      } else {
        rawSums[key] += val
        knownMassByNutrient[key] += gramResolution.grams
      }
    }
  }

  const perServingRaw = {}
  const completeness = {}
  let anyPartialNutrient = false

  for (const key of CANONICAL_NUTRIENT_KEYS) {
    const missingList = missingByNutrient[key]
    const knownFraction =
      totalResolvedMassG > 0
        ? Math.round((knownMassByNutrient[key] / totalResolvedMassG) * 1000) / 1000
        : 0

    // If ZERO ingredients had known value for this nutrient (or all failed link), preserve NULL
    if (knownMassByNutrient[key] === 0) {
      perServingRaw[key] = null
      completeness[key] = {
        status: 'unknown',
        knownFraction: 0,
        missingIngredients: missingList,
      }
      anyPartialNutrient = true
    } else if (missingList.length > 0 || unlinkedCount > 0 || uncertainQtyCount > 0) {
      perServingRaw[key] = rawSums[key] / baseServings
      completeness[key] = {
        status: 'partial',
        knownFraction,
        missingIngredients: missingList,
      }
      anyPartialNutrient = true
    } else {
      perServingRaw[key] = rawSums[key] / baseServings
      completeness[key] = {
        status: 'complete',
        knownFraction: 1,
        missingIngredients: [],
      }
    }
  }

  const hasCoreMacros =
    perServingRaw.energyKcal !== null &&
    perServingRaw.proteinG !== null &&
    perServingRaw.carbsG !== null &&
    perServingRaw.fatG !== null &&
    unlinkedCount === 0 &&
    uncertainQtyCount === 0

  return {
    derivedFromUsda: true,
    isAutoPlanEligible: hasCoreMacros && stateMismatchCount === 0,
    servingGramsApprox: Math.round(totalResolvedMassG / baseServings),
    perServingRaw,
    perServingDisplay: Object.fromEntries(
      CANONICAL_NUTRIENT_KEYS.map((k) => [k, roundDisplay(perServingRaw[k], k)]),
    ),
    completeness,
    isPartialData: anyPartialNutrient || unlinkedCount > 0 || uncertainQtyCount > 0,
    diagnostics: {
      unlinkedCount,
      uncertainQtyCount,
      stateMismatchCount,
      missingDetails,
    },
  }
}

/**
 * Scale a recipe's per-serving nutrition linearly by portionMultiplier.
 * Preserves unknown (`null`) strictly separately from `0`.
 */
export function scaleRecipeNutrition(nutritionProfile, portionMultiplier = 1) {
  const mult = Number(portionMultiplier)
  if (!Number.isFinite(mult) || mult <= 0 || !nutritionProfile?.perServingRaw) {
    return null
  }

  const scaledRaw = {}
  const scaledDisplay = {}

  for (const key of CANONICAL_NUTRIENT_KEYS) {
    const base = nutritionProfile.perServingRaw[key]
    if (base === null || base === undefined) {
      scaledRaw[key] = null
      scaledDisplay[key] = null
    } else {
      const exact = base * mult
      scaledRaw[key] = exact
      scaledDisplay[key] = roundDisplay(exact, key)
    }
  }

  return {
    portionMultiplier: mult,
    servingGramsApprox: nutritionProfile.servingGramsApprox
      ? Math.round(nutritionProfile.servingGramsApprox * mult)
      : null,
    raw: scaledRaw,
    display: scaledDisplay,
    completeness: nutritionProfile.completeness,
    isPartialData: Boolean(nutritionProfile.isPartialData),
  }
}

/**
 * Aggregate nutrition across multiple scaled meal entries (e.g., 1 day's 4 slots),
 * preserving sum-of-known-values alongside explicit completeness status & missing list.
 */
export function aggregateMealNutritionList(scaledMeals = []) {
  const rawTotals = {}
  const missingCounts = {}
  const unknownCounts = {}
  const missingSources = {}

  for (const key of CANONICAL_NUTRIENT_KEYS) {
    rawTotals[key] = 0
    missingCounts[key] = 0
    unknownCounts[key] = 0
    missingSources[key] = []
  }

  const validMeals = (scaledMeals || []).filter(Boolean)

  for (const entry of validMeals) {
    const nut = entry.nutrition || entry
    for (const key of CANONICAL_NUTRIENT_KEYS) {
      const val = nut.raw?.[key]
      const comp = nut.completeness?.[key]
      if (val === null || val === undefined) {
        unknownCounts[key] += 1
        missingCounts[key] += 1
        missingSources[key].push(entry.recipeName || entry.name || 'Meal')
      } else {
        rawTotals[key] += val
        if (comp && comp.status !== 'complete') {
          missingCounts[key] += 1
          if (Array.isArray(comp.missingIngredients)) {
            missingSources[key].push(...comp.missingIngredients)
          }
        }
      }
    }
  }

  const displayTotals = {}
  const completeness = {}
  let hasAnyPartialOrUnknown = false

  for (const key of CANONICAL_NUTRIENT_KEYS) {
    const allUnknown = validMeals.length > 0 && unknownCounts[key] === validMeals.length
    if (allUnknown) {
      rawTotals[key] = null
      displayTotals[key] = null
      completeness[key] = {
        status: 'unknown',
        partialMealCount: missingCounts[key],
        missingDetails: Array.from(new Set(missingSources[key])),
      }
      hasAnyPartialOrUnknown = true
    } else if (missingCounts[key] > 0) {
      displayTotals[key] = roundDisplay(rawTotals[key], key)
      completeness[key] = {
        status: 'partial',
        partialMealCount: missingCounts[key],
        missingDetails: Array.from(new Set(missingSources[key])),
      }
      hasAnyPartialOrUnknown = true
    } else {
      displayTotals[key] = roundDisplay(rawTotals[key], key)
      completeness[key] = {
        status: 'complete',
        partialMealCount: 0,
        missingDetails: [],
      }
    }
  }

  return {
    mealCount: validMeals.length,
    raw: rawTotals,
    display: displayTotals,
    completeness,
    isPartialData: hasAnyPartialOrUnknown,
  }
}

/**
 * Consistency check verifying macro-derived energy (4/4/9) aligns with reported energyKcal
 * within documented physiological/fibre tolerance (default ±25% or ±45 kcal for small snacks).
 */
export function checkMacroEnergyConsistency(nutritionProfile) {
  const raw = nutritionProfile?.perServingRaw
  if (!raw || raw.energyKcal === null || raw.proteinG === null || raw.carbsG === null || raw.fatG === null) {
    return { consistent: false, reason: 'missing_core_macros' }
  }
  const derivedKcal = raw.proteinG * 4 + raw.carbsG * 4 + raw.fatG * 9
  const diff = Math.abs(derivedKcal - raw.energyKcal)
  const tolerance = Math.max(45, raw.energyKcal * 0.25)
  return {
    consistent: diff <= tolerance,
    reportedKcal: Math.round(raw.energyKcal),
    macroDerivedKcal: Math.round(derivedKcal),
    diffKcal: Math.round(diff),
  }
}
