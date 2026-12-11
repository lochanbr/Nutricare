import { DAYS_OF_WEEK } from '../../data/mealIngredients.js'
import { resolveCountryCuisineAffinity } from '../../data/planner/cuisineRegions.js'
import { PLANNER_SAFETY_CONFIG } from '../../data/planner/nutritionTargetConfig.js'
import { evaluateRecipeHardEligibility } from './allergenDerivation.js'
import { scaleRecipeNutrition } from './ingredientNutrition.js'
import {
  normalizeCuisineMode,
  PLANNER_SCORE_WEIGHTS,
  recomputePlanSummaries,
} from './planningEngine.js'

function collectUsedRecipeIdsExcludingSlot(plan, excludeDay, excludeSlotId) {
  const used = new Set()
  if (!plan?.days) return used
  for (const dayName of DAYS_OF_WEEK) {
    const dayMap = plan.days[dayName] || {}
    for (const [slotId, entry] of Object.entries(dayMap)) {
      if (dayName === excludeDay && slotId === excludeSlotId) continue
      if (entry?.recipe?.id) used.add(entry.recipe.id)
    }
  }
  return used
}

function buildEffectiveConstraints(preferences = {}, settings = {}) {
  const hardMaxPrep =
    Number(settings.maxPrepMinutes) > 0
      ? Number(settings.maxPrepMinutes)
      : preferences.cookingTime &&
          preferences.cookingTime !== 'flexible' &&
          settings.treatCookingTimeAsHard !== false
        ? Number(preferences.cookingTime)
        : null

  const explicitMix =
    settings.cuisineMixSource === 'user' ||
    settings.cuisineMix === 'mostly_local' ||
    settings.cuisineMix === 'mostly_international' ||
    settings.cuisineMix === 'local' ||
    settings.cuisineMix === 'international'
      ? settings.cuisineMix
      : null

  const cuisineMode = normalizeCuisineMode(explicitMix, preferences.mealPreference)

  const preferredCuisines =
    Array.isArray(settings.preferredCuisines) && settings.preferredCuisines.length > 0
      ? settings.preferredCuisines
      : preferences.mealPreference === 'custom' && preferences.customCuisinesSource === 'user'
        ? preferences.customCuisines || []
        : preferences.mealPreference &&
            !['local', 'international', 'mixed', 'custom'].includes(preferences.mealPreference)
          ? [preferences.mealPreference]
          : []

  return {
    foodPreference: preferences.foodPreference || 'balanced',
    restrictions: preferences.restrictions || [],
    intolerances: preferences.intolerances || [],
    customAllergies: preferences.customAllergies || '',
    religiousRestrictions: preferences.religiousRestrictions || '',
    dislikedIngredients: settings.dislikedIngredients || [],
    allowUnknownAllergens: Boolean(settings.allowUnknownAllergens),
    hardMaxPrepMinutes: hardMaxPrep,
    preferredCuisines,
    avoidedCuisines: settings.avoidedCuisines || [],
    cuisineMode,
    allowRepeatsOptIn: Boolean(settings.allowRepeatsOptIn),
  }
}

/**
 * Return ranked single-meal replacement candidates respecting hard constraints, remaining daily budget,
 * and weekly uniqueness. Also provides deltas & plain-language reason keys.
 */
export function getRankedReplacements({
  plan,
  dayName,
  slotId,
  recipes = [],
  targets,
  profile = {},
  preferences = {},
  settings = {},
  searchText = '',
} = {}) {
  if (!plan || !dayName || !slotId) return []

  const constraints = buildEffectiveConstraints(preferences, settings)
  const affinity = resolveCountryCuisineAffinity(profile.countryCode, profile.stateRegion)
  const currentEntry = plan.days?.[dayName]?.[slotId]
  const currentRecipe = currentEntry?.recipe || null
  const currentScaled = currentRecipe
    ? scaleRecipeNutrition(currentRecipe.nutrition, currentEntry.portionMultiplier || 1)
    : null

  const dayTotals = plan.daySummaries?.[dayName]
  const currentDayKcal = dayTotals?.raw?.energyKcal || 0
  const currentDayProt = dayTotals?.raw?.proteinG || 0
  const currentSlotKcal = currentScaled?.raw?.energyKcal || 0
  const currentSlotProt = currentScaled?.raw?.proteinG || 0
  const remainingTargetKcal = Math.max(150, (targets?.dailyTargetKcal || 2000) - (currentDayKcal - currentSlotKcal))

  const usedOtherSlots = collectUsedRecipeIdsExcludingSlot(plan, dayName, slotId)
  const dayCuisines = new Set(
    Object.entries(plan.days?.[dayName] || {})
      .filter(([s, e]) => s !== slotId && e?.recipe?.cuisine)
      .map(([, e]) => e.recipe.cuisine),
  )

  const q = String(searchText || '').trim().toLowerCase()

  const candidates = recipes.filter((r) => {
    if (!r.nutrition?.isAutoPlanEligible) return false
    if (!r.slots.includes(slotId)) return false
    if (currentRecipe && r.id === currentRecipe.id) return false
    if (!constraints.allowRepeatsOptIn && usedOtherSlots.has(r.id)) return false
    if (!evaluateRecipeHardEligibility(r, constraints).eligible) return false
    if (q) {
      const hay = `${r.name} ${r.description} ${r.cuisineLabel} ${r.mainIngredientGroup}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return candidates
    .map((candidate) => {
      const baseKcal = candidate.nutrition.perServingRaw.energyKcal || 300
      const idealMult = Math.min(
        PLANNER_SAFETY_CONFIG.autoPortionMax,
        Math.max(
          PLANNER_SAFETY_CONFIG.autoPortionMin,
          Math.round(remainingTargetKcal / baseKcal / 0.25) * 0.25,
        ),
      )

      const candidateScaled = scaleRecipeNutrition(candidate.nutrition, idealMult)
      const candKcal = candidateScaled.raw.energyKcal || 0
      const candProt = candidateScaled.raw.proteinG || 0
      const candCarbs = candidateScaled.raw.carbsG || 0
      const candFat = candidateScaled.raw.fatG || 0
      const candFibre = candidateScaled.raw.fibreG ?? null

      const resultingDayKcal = Math.round(currentDayKcal - currentSlotKcal + candKcal)
      const kcalErr = Math.abs(resultingDayKcal - (targets?.dailyTargetKcal || 2000))
      const addsCuisineVariety = !dayCuisines.has(candidate.cuisine)
      const isPrimary =
        affinity.primaryCuisines.includes(candidate.cuisine) ||
        (profile.countryCode && (candidate.countryCodes || []).includes(profile.countryCode))
      const isExplicit = constraints.preferredCuisines.includes(candidate.cuisine)
      let affinityBoost
      if (isExplicit) {
        affinityBoost = Math.round(PLANNER_SCORE_WEIGHTS.explicitPreferredCuisineBoost * 0.5)
      } else if (constraints.cuisineMode === 'international') {
        affinityBoost = isPrimary ? -8 : 16
      } else if (constraints.cuisineMode === 'local') {
        affinityBoost = isPrimary ? 24 : 0
      } else {
        affinityBoost = isPrimary ? 14 : 0
      }
      const avoidedPenalty = constraints.avoidedCuisines.includes(candidate.cuisine) ? -45 : 0

      const score =
        100 -
        kcalErr * 0.18 +
        (addsCuisineVariety ? 14 : 0) +
        (candProt > currentSlotProt ? 8 : 0) +
        affinityBoost +
        avoidedPenalty

      const reasonKeys = []
      if (kcalErr <= (targets?.dailyTargetKcal || 2000) * 0.06) {
        reasonKeys.push('keepsDayOnTarget')
      }
      if (candProt >= currentSlotProt + 3) {
        reasonKeys.push('addsProtein')
      }
      if (candFibre !== null && candFibre >= (currentScaled?.raw?.fibreG || 0) + 2) {
        reasonKeys.push('addsFibre')
      }
      if (addsCuisineVariety) {
        reasonKeys.push('addsCuisineVariety')
      }
      if (candidate.totalTimeMinutes <= 15) {
        reasonKeys.push('quickPrep')
      }
      if (reasonKeys.length === 0) {
        reasonKeys.push('balancedFit')
      }

      return {
        recipe: candidate,
        suggestedMultiplier: idealMult,
        scaled: candidateScaled,
        deltas: {
          calories: Math.round(candKcal - currentSlotKcal),
          proteinG: Math.round((candProt - currentSlotProt) * 10) / 10,
          carbsG: Math.round((candCarbs - (currentScaled?.raw?.carbsG || 0)) * 10) / 10,
          fatG: Math.round((candFat - (currentScaled?.raw?.fatG || 0)) * 10) / 10,
        },
        resultingDay: {
          energyKcal: resultingDayKcal,
          proteinG: Math.round((currentDayProt - currentSlotProt + candProt) * 10) / 10,
        },
        reasonKeys,
        score,
      }
    })
    .sort((a, b) => b.score - a.score)
}

/**
 * Evaluate a manual user recipe selection from Recipe Explorer against hard constraints
 * and soft variety/target notes before confirming replacement.
 */
export function evaluateManualRecipeCandidate({
  recipe,
  slotId,
  plan,
  dayName,
  preferences = {},
  settings = {},
} = {}) {
  if (!recipe) return { allowed: false, hardReasons: ['recipe_missing'], softWarnings: [] }

  const constraints = buildEffectiveConstraints(preferences, settings)
  const hard = evaluateRecipeHardEligibility(recipe, constraints)
  const hardReasons = [...hard.reasons]

  if (!recipe.nutrition?.isAutoPlanEligible) {
    hardReasons.push('incomplete_core_nutrition')
  }

  if (hardReasons.length > 0) {
    return { allowed: false, hardReasons, softWarnings: [] }
  }

  const softWarnings = []
  if (slotId && !recipe.slots.includes(slotId)) {
    softWarnings.push('different_slot_type')
  }
  const usedElsewhere = collectUsedRecipeIdsExcludingSlot(plan, dayName, slotId)
  if (usedElsewhere.has(recipe.id)) {
    softWarnings.push('already_in_week')
  }

  return {
    allowed: true,
    hardReasons: [],
    softWarnings,
  }
}

/**
 * Apply single-meal replacement without touching any other day/slot, returning updated plan + previous snapshot.
 */
export function applySlotReplacement({
  plan,
  dayName,
  slotId,
  newRecipe,
  portionMultiplier = 1,
  targets,
  keepLockState = true,
} = {}) {
  if (!plan?.days?.[dayName] || !newRecipe) return { nextPlan: plan, previousPlan: plan }
  const prevSlot = plan.days[dayName][slotId] || {}

  const nextPlanRaw = {
    ...plan,
    days: {
      ...plan.days,
      [dayName]: {
        ...plan.days[dayName],
        [slotId]: {
          ...prevSlot,
          planItemId: prevSlot.planItemId || `plan-${plan.weekStartDate}-${dayName}-${slotId}`,
          status: 'filled',
          recipeId: newRecipe.id,
          recipe: newRecipe,
          portionMultiplier: Number(portionMultiplier) || 1,
          locked: keepLockState ? Boolean(prevSlot.locked) : true,
          completed: Boolean(prevSlot.completed),
          userSelected: true,
          autoGenerated: false,
          constraintWarning: false,
          updatedAt: new Date().toISOString(),
        },
      },
    },
  }

  return {
    nextPlan: recomputePlanSummaries(nextPlanRaw, targets),
    previousPlan: plan,
  }
}

/**
 * Update a single slot's portion multiplier safely within [0.5, 3.0] and flag far-from-auto moves.
 */
export function updateSlotPortionMultiplier({
  plan,
  dayName,
  slotId,
  portionMultiplier,
  targets,
} = {}) {
  const num = Number(portionMultiplier)
  if (!Number.isFinite(num)) return { nextPlan: plan, isFarFromSuggested: false }

  const clamped = Math.min(
    PLANNER_SAFETY_CONFIG.manualPortionMax,
    Math.max(PLANNER_SAFETY_CONFIG.manualPortionMin, Math.round(num * 100) / 100),
  )

  const isFarFromSuggested =
    clamped < PLANNER_SAFETY_CONFIG.autoPortionMin ||
    clamped > PLANNER_SAFETY_CONFIG.autoPortionMax

  const prevSlot = plan?.days?.[dayName]?.[slotId]
  if (!prevSlot || !prevSlot.recipe) return { nextPlan: plan, isFarFromSuggested }

  const nextPlanRaw = {
    ...plan,
    days: {
      ...plan.days,
      [dayName]: {
        ...plan.days[dayName],
        [slotId]: {
          ...prevSlot,
          portionMultiplier: clamped,
          updatedAt: new Date().toISOString(),
        },
      },
    },
  }

  return {
    nextPlan: recomputePlanSummaries(nextPlanRaw, targets),
    isFarFromSuggested,
  }
}
