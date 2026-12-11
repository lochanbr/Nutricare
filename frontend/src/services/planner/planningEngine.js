import { DAYS_OF_WEEK } from '../../data/mealIngredients.js'
import { resolveCountryCuisineAffinity } from '../../data/planner/cuisineRegions.js'
import {
  DEFAULT_INGREDIENT_GROUP_WEEKLY_CAPS,
  PLANNER_SAFETY_CONFIG,
} from '../../data/planner/nutritionTargetConfig.js'
import { evaluateRecipeHardEligibility } from './allergenDerivation.js'
import {
  aggregateMealNutritionList,
  scaleRecipeNutrition,
} from './ingredientNutrition.js'

export const PLAN_ALGORITHM_VERSION = 'nutricare-csp-1.1.0'

/**
 * Named scoring weights for candidate selection (Nutrition remains authoritative;
 * country/cuisine affinity operates cleanly among nutritionally viable candidates).
 */
export const PLANNER_SCORE_WEIGHTS = Object.freeze({
  nutritionBase: 46,
  nutritionFloor: -40,
  kcalErrorPenalty: 0.14,
  proteinBonusCap: 16,
  proteinDivisor: 2.3,

  // Explicit user overrides always outweigh derived country affinities
  explicitPreferredCuisineBoost: 54,
  explicitAvoidedCuisinePenalty: -80,

  // Local mode weights
  localDirectCountryBoost: 36,
  localPrimaryCuisineBoost: 32,
  localSecondaryCuisineBoost: 14,
  localSubRegionBoost: 14,
  localNonAffinityOffset: -12,

  // Mixed mode weights
  mixedDirectCountryBoost: 24,
  mixedPrimaryCuisineBoost: 22,
  mixedSecondaryCuisineBoost: 10,
  mixedSubRegionBoost: 10,

  // International mode weights (favors global variety outside user's primary country)
  intlNonLocalBoost: 26,
  intlLocalPrimaryPenalty: -14,

  // Anti-dominance & repetition spacing
  nonLocalWeeklySoftCap: 2,
  nonLocalOverCapBasePenalty: -32,
  nonLocalOverCapStepPenalty: -12,
  anyCuisineOverSoftCap: 6,
  intlAnyCuisineSoftCap: 4,
  anyCuisineOverCapStepPenalty: -10,
  consecutiveSameCuisinePenalty: -20,
  yesterdaySameSlotCuisinePenalty: -16,
  consecutiveSameMethodPenalty: -14,
  sameDayDoubleRicePenalty: -24,
  sameDayDoubleRiceLocalPenalty: -6,
  softPrepExceededPenalty: -30,
  authoredUsdaBonus: 4,
})

/**
 * Deterministic PRNG (Mulberry32) so identical (inputs + seed) always produces identical plans.
 */
function createSeededRng(seedInput = 42) {
  let state = (Number(seedInput) || 42) >>> 0
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Return timezone-safe local Monday date string (`YYYY-MM-DD`) for a given reference date.
 */
export function getLocalWeekStartDate(dateInput = new Date()) {
  const d =
    dateInput instanceof Date ? new Date(dateInput.getTime()) : new Date(dateInput)
  if (Number.isNaN(d.getTime())) {
    const now = new Date()
    return getLocalWeekStartDate(now)
  }
  const dayOfWeek = d.getDay() // 0 = Sun, 1 = Mon ... 6 = Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  d.setDate(d.getDate() + diffToMonday)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function getSlotOrder(mealsPerDay) {
  return Number(mealsPerDay) === 3
    ? ['breakfast', 'lunch', 'dinner']
    : ['breakfast', 'lunch', 'snack', 'dinner']
}

export function normalizeCuisineMode(cuisineMix, mealPreference) {
  const raw = String(cuisineMix || '').toLowerCase()
  if (raw === 'mostly_local' || raw === 'local') return 'local'
  if (raw === 'mostly_international' || raw === 'international') return 'international'
  const pref = String(mealPreference || '').toLowerCase()
  if (pref === 'local') return 'local'
  if (pref === 'international') return 'international'
  return 'mixed'
}

function buildEffectiveConstraints(profile = {}, preferences = {}, settings = {}) {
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
      : preferences.mealPreference === 'custom' &&
          preferences.customCuisinesSource === 'user'
        ? preferences.customCuisines || []
        : preferences.mealPreference &&
            !['local', 'international', 'mixed', 'custom'].includes(
              preferences.mealPreference,
            )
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
    cuisineMix:
      cuisineMode === 'local'
        ? 'mostly_local'
        : cuisineMode === 'international'
          ? 'mostly_international'
          : 'mixed',
    cuisineMode,
    allowRepeatsOptIn: Boolean(settings.allowRepeatsOptIn),
    countryCode: profile.countryCode || '',
    stateRegion: profile.stateRegion || '',
    mealPreference: preferences.mealPreference || 'mixed',
    softPrepMinutes:
      !hardMaxPrep && preferences.cookingTime && preferences.cookingTime !== 'flexible'
        ? Number(preferences.cookingTime)
        : null,
  }
}

function isRiceDish(recipe) {
  const txt = `${recipe.name} ${recipe.mainIngredientGroup}`.toLowerCase()
  return recipe.mainIngredientGroup === 'rice_millet' || /\brice\b/.test(txt)
}

function scoreCandidate({
  recipe,
  slotId,
  dayIndex,
  dayState,
  weekCounts,
  slotCuisinePoolSizes,
  constraints,
  affinity,
  slotBudget,
  relaxFlags,
  tieJitter,
}) {
  const W = PLANNER_SCORE_WEIGHTS
  const baseKcal = recipe.nutrition?.perServingRaw?.energyKcal || 350
  const baseProt = recipe.nutrition?.perServingRaw?.proteinG || 10

  // 1. Authoritative Nutrition Fit to Slot Budget (never beaten by a poor-fit cuisine boost)
  const idealMult = Math.min(
    PLANNER_SAFETY_CONFIG.autoPortionMax,
    Math.max(PLANNER_SAFETY_CONFIG.autoPortionMin, (slotBudget?.targetKcal || 450) / baseKcal),
  )
  const fittedKcal = baseKcal * idealMult
  const kcalError = Math.abs(fittedKcal - (slotBudget?.targetKcal || fittedKcal))
  const protBonus = Math.min(W.proteinBonusCap, (baseProt * idealMult) / W.proteinDivisor)
  const nutritionScore =
    Math.max(W.nutritionFloor, W.nutritionBase - kcalError * W.kcalErrorPenalty) + protBonus

  // 2. Country, Regional Affinity, Cuisine Mode & Explicit Override Score
  let cuisineScore = 0
  const cuisine = recipe.cuisine
  const sub = recipe.subCuisine
  const mode = constraints.cuisineMode || 'mixed'
  const hasExplicitCuisinePref = constraints.preferredCuisines.length > 0

  const isDirectCountry = Boolean(
    constraints.countryCode && (recipe.countryCodes || []).includes(constraints.countryCode),
  )
  const isPrimaryCuisine =
    affinity.primaryCuisines.includes(cuisine) || affinity.primaryCuisines.includes(sub)
  const isSecondaryCuisine =
    (affinity.secondaryCuisines || []).includes(cuisine) ||
    (affinity.secondaryCuisines || []).includes(sub)
  const matchesSubRegion =
    affinity.preferredSubCuisines?.length > 0 && affinity.preferredSubCuisines.includes(sub)
  const cuisineWeight = affinity.weights?.[cuisine] ?? (isPrimaryCuisine ? 0.9 : 0.45)

  const matchesExplicit =
    constraints.preferredCuisines.includes(cuisine) ||
    constraints.preferredCuisines.includes(sub)

  if (matchesExplicit) {
    cuisineScore += W.explicitPreferredCuisineBoost
  } else if (hasExplicitCuisinePref && mode !== 'mixed') {
    cuisineScore -= 14
  }

  if (constraints.avoidedCuisines.includes(cuisine) || constraints.avoidedCuisines.includes(sub)) {
    cuisineScore += W.explicitAvoidedCuisinePenalty
  }

  if (mode === 'local') {
    if (isDirectCountry) cuisineScore += W.localDirectCountryBoost
    if (isPrimaryCuisine) cuisineScore += W.localPrimaryCuisineBoost * cuisineWeight
    else if (isSecondaryCuisine) cuisineScore += W.localSecondaryCuisineBoost
    else if (!matchesExplicit) cuisineScore += W.localNonAffinityOffset
    if (matchesSubRegion) cuisineScore += W.localSubRegionBoost
  } else if (mode === 'international') {
    if (!isPrimaryCuisine && !isDirectCountry) {
      cuisineScore += W.intlNonLocalBoost
    } else if (isDirectCountry || isPrimaryCuisine) {
      cuisineScore += W.intlLocalPrimaryPenalty
    }
    if (isSecondaryCuisine && !isDirectCountry) {
      cuisineScore += 6
    }
  } else {
    if (isDirectCountry) cuisineScore += W.mixedDirectCountryBoost
    if (isPrimaryCuisine) cuisineScore += W.mixedPrimaryCuisineBoost * cuisineWeight
    else if (isSecondaryCuisine) cuisineScore += W.mixedSecondaryCuisineBoost
    if (matchesSubRegion) cuisineScore += W.mixedSubRegionBoost
  }

  // Catalogue-size anti-dominance guard: prevent larger pools (e.g., Indian recipes) from
  // overwhelming non-local users via raw headcount, while protecting authentic local choices.
  const cuisineWeekCount = weekCounts.cuisineCounts[cuisine] || 0
  const poolSizeForCuisine = slotCuisinePoolSizes?.[cuisine] || 1
  const sizeNormalizationNudge = poolSizeForCuisine > 8 ? -Math.min(6, (poolSizeForCuisine - 8) * 0.6) : 0
  if (!isPrimaryCuisine && !isDirectCountry && !matchesExplicit) {
    cuisineScore += sizeNormalizationNudge
    if (cuisineWeekCount >= W.nonLocalWeeklySoftCap) {
      cuisineScore +=
        W.nonLocalOverCapBasePenalty +
        (cuisineWeekCount - W.nonLocalWeeklySoftCap) * W.nonLocalOverCapStepPenalty
    }
  } else if (
    !matchesExplicit &&
    mode === 'international' &&
    cuisineWeekCount >= W.intlAnyCuisineSoftCap
  ) {
    cuisineScore +=
      (cuisineWeekCount - W.intlAnyCuisineSoftCap + 1) * W.anyCuisineOverCapStepPenalty * 1.6
  } else if (!matchesExplicit && cuisineWeekCount >= W.anyCuisineOverSoftCap && mode !== 'local') {
    cuisineScore += (cuisineWeekCount - W.anyCuisineOverSoftCap + 1) * W.anyCuisineOverCapStepPenalty
  }

  if (!relaxFlags.relaxSoftCuisineMethod) {
    const prevSameDay = dayState.cuisinesUsedToday[dayState.cuisinesUsedToday.length - 1]
    if (prevSameDay && prevSameDay === cuisine && mode !== 'local' && !matchesExplicit) {
      cuisineScore += W.consecutiveSameCuisinePenalty
    }
    const usedYesterdaySameSlot = weekCounts.lastDayCuisineBySlot[slotId]
    if (usedYesterdaySameSlot && usedYesterdaySameSlot === cuisine && mode !== 'local' && !matchesExplicit) {
      cuisineScore += W.yesterdaySameSlotCuisinePenalty
    }
    const prevMethod = dayState.methodsUsedToday[dayState.methodsUsedToday.length - 1]
    if (prevMethod && prevMethod === recipe.cookingMethod) {
      cuisineScore += W.consecutiveSameMethodPenalty
    }
    if (slotId === 'dinner' && dayState.lunchIsRice && isRiceDish(recipe)) {
      cuisineScore += mode === 'local' ? W.sameDayDoubleRiceLocalPenalty : W.sameDayDoubleRicePenalty
    }
  }

  // 3. Ingredient group diversity caps & daily egg rule
  let groupScore = 0
  const group = recipe.mainIngredientGroup || 'vegetables_greens'
  const weeklyGroupCap = DEFAULT_INGREDIENT_GROUP_WEEKLY_CAPS[group] ?? 4
  const usedInWeek = weekCounts.groupCounts[group] || 0

  if (!relaxFlags.relaxIngredientCaps) {
    if (usedInWeek >= weeklyGroupCap) {
      groupScore -= 80
    } else {
      groupScore += (weeklyGroupCap - usedInWeek) * 6
    }
    if (group === 'egg_centred' && dayState.eggMealsToday >= 1) {
      groupScore -= 75
    }
  }

  const dataSourceBonus = recipe.source === 'nutricare-authored' ? W.authoredUsdaBonus : 0

  let prepScore = 0
  if (!relaxFlags.relaxSoftPrep && constraints.softPrepMinutes) {
    if (recipe.totalTimeMinutes > constraints.softPrepMinutes) {
      prepScore += W.softPrepExceededPenalty
    }
  }

  const varietySpreadBonus =
    isPrimaryCuisine || matchesExplicit
      ? Math.max(-8, 10 - cuisineWeekCount * 1.4) - dayIndex * 0.01
      : Math.max(-18, 10 - cuisineWeekCount * 3.0) - dayIndex * 0.01

  return (
    nutritionScore +
    cuisineScore +
    groupScore +
    prepScore +
    varietySpreadBonus +
    dataSourceBonus +
    tieJitter
  )
}

function fitDayPortions({
  dayMeals,
  activeSlots,
  dailyTargetKcal,
  tolerancePct,
  slotBudgets,
}) {
  // Compute current fixed total (locked or completed meals stay untouched)
  const computeDaySum = (mealsMap) => {
    const entries = activeSlots
      .map((s) => {
        const item = mealsMap[s]
        if (!item || !item.recipe) return null
        return {
          recipeName: item.recipe.name,
          nutrition: scaleRecipeNutrition(item.recipe.nutrition, item.portionMultiplier),
        }
      })
      .filter(Boolean)
    return aggregateMealNutritionList(entries)
  }

  // Initial pass: set ideal discrete 0.25x steps for auto-generated unlocked/incomplete slots
  for (const slotId of activeSlots) {
    const entry = dayMeals[slotId]
    if (!entry || !entry.recipe || entry.locked || entry.completed) continue
    const baseKcal = entry.recipe.nutrition?.perServingRaw?.energyKcal || 350
    const targetSlotKcal = slotBudgets[slotId]?.targetKcal || dailyTargetKcal * 0.25
    const rawRatio = targetSlotKcal / baseKcal
    const quantized = Math.round(rawRatio / 0.25) * 0.25
    entry.portionMultiplier = Math.min(
      PLANNER_SAFETY_CONFIG.autoPortionMax,
      Math.max(PLANNER_SAFETY_CONFIG.autoPortionMin, quantized),
    )
  }

  // Coordinate-descent refinement across adjustable slots to tighten total daily energy fit
  const adjustableSlots = activeSlots.filter((s) => {
    const e = dayMeals[s]
    return e && e.recipe && !e.locked && !e.completed
  })

  for (let pass = 0; pass < 4 && adjustableSlots.length > 0; pass += 1) {
    const currentTotals = computeDaySum(dayMeals)
    const currentKcal = currentTotals.raw.energyKcal || 0
    const diff = dailyTargetKcal - currentKcal
    if (Math.abs(diff) <= dailyTargetKcal * tolerancePct) break

    let improved = false
    for (const slotId of adjustableSlots) {
      const item = dayMeals[slotId]
      const currentMult = item.portionMultiplier
      const stepDelta = diff > 0 ? 0.25 : -0.25
      const nextMult = Math.round((currentMult + stepDelta) * 100) / 100
      if (
        nextMult < PLANNER_SAFETY_CONFIG.autoPortionMin ||
        nextMult > PLANNER_SAFETY_CONFIG.autoPortionMax
      ) {
        continue
      }

      const beforeErr = Math.abs((computeDaySum(dayMeals).raw.energyKcal || 0) - dailyTargetKcal)
      item.portionMultiplier = nextMult
      const afterErr = Math.abs((computeDaySum(dayMeals).raw.energyKcal || 0) - dailyTargetKcal)
      if (afterErr < beforeErr) {
        improved = true
      } else {
        item.portionMultiplier = currentMult
      }
    }
    if (!improved) break
  }

  const finalTotals = computeDaySum(dayMeals)
  const finalKcal = finalTotals.raw.energyKcal || 0
  const deviationPct = dailyTargetKcal > 0 ? Math.abs(finalKcal - dailyTargetKcal) / dailyTargetKcal : 0

  return {
    totals: finalTotals,
    deviationPct: Math.round(deviationPct * 1000) / 1000,
    withinTolerance: deviationPct <= tolerancePct,
  }
}

/**
 * Deterministic Seedable Weekly Planning Engine implementing `PlanGenerator`.
 */
export const DeterministicPlanGenerator = {
  id: 'nutricare-deterministic-csp-v1',
  version: PLAN_ALGORITHM_VERSION,

  /**
   * Generate a complete 7-day weekly plan (Monday–Sunday × 3 or 4 slots), preserving locked & completed meals.
   */
  generate({
    weekStartDate = null,
    profile = {},
    preferences = {},
    settings = {},
    targets,
    recipes = [],
    locks = {},
    completed = {},
    preservedSlotKeys = {},
    existingPlan = null,
    seed = 20261210,
  }) {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const rng = createSeededRng(seed)
    const startMonday = weekStartDate || getLocalWeekStartDate(new Date())
    const activeSlots = getSlotOrder(preferences.mealsPerDay)
    const constraints = buildEffectiveConstraints(profile, preferences, settings)
    const affinity = resolveCountryCuisineAffinity(
      constraints.countryCode,
      constraints.stateRegion,
    )

    // 1. Build strictly eligible pools per slot (only recipes with complete auto-plan nutrition)
    const eligiblePoolsBySlot = {}
    const poolDiagnosticsBySlot = {}
    const slotCuisinePoolSizesBySlot = {}
    const degradationBySlot = {}

    for (const slotId of activeSlots) {
      const slotCandidates = recipes.filter(
        (r) =>
          r.nutrition?.isAutoPlanEligible &&
          r.slots.includes(slotId) &&
          evaluateRecipeHardEligibility(r, constraints).eligible,
      )
      eligiblePoolsBySlot[slotId] = slotCandidates
      const cuisineSizes = {}
      let directOrPrimaryCount = 0
      let regionalNeighborCount = 0
      let internationalCount = 0
      for (const r of slotCandidates) {
        cuisineSizes[r.cuisine] = (cuisineSizes[r.cuisine] || 0) + 1
        const inPrimary =
          (constraints.countryCode && (r.countryCodes || []).includes(constraints.countryCode)) ||
          affinity.primaryCuisines.includes(r.cuisine)
        const inNeighbor = (affinity.secondaryCuisines || []).includes(r.cuisine)
        if (inPrimary) directOrPrimaryCount += 1
        else if (inNeighbor) regionalNeighborCount += 1
        else internationalCount += 1
      }
      slotCuisinePoolSizesBySlot[slotId] = cuisineSizes
      degradationBySlot[slotId] =
        directOrPrimaryCount >= 7
          ? 'country_or_primary_sufficient'
          : directOrPrimaryCount + regionalNeighborCount >= 7
            ? 'widened_to_regional_neighbors'
            : 'widened_to_international_pool'
      poolDiagnosticsBySlot[slotId] = {
        eligibleCount: slotCandidates.length,
        neededCount: DAYS_OF_WEEK.length,
        sufficientForWeek: slotCandidates.length >= DAYS_OF_WEEK.length,
        directOrPrimaryCount,
        regionalNeighborCount,
        internationalCount,
        degradationTier: degradationBySlot[slotId],
      }
    }

    // Track week state initialized from locked & completed existing slots
    const usedRecipeIds = new Set()
    const weekCounts = {
      groupCounts: {},
      cuisineCounts: {},
      lastDayCuisineBySlot: {},
    }

    const planDays = {}
    const relaxationsApplied = new Set()
    const gaps = []
    let repeatCount = 0

    for (const dayName of DAYS_OF_WEEK) {
      planDays[dayName] = {}
      const existingDay = existingPlan?.days?.[dayName] || {}
      for (const slotId of activeSlots) {
        const slotKey = `${dayName}__${slotId}`
        const isLocked = Boolean(locks?.[slotKey] || existingDay?.[slotId]?.locked)
        const isCompleted = Boolean(completed?.[slotKey] || existingDay?.[slotId]?.completed)
        const isFixedForRun = isLocked || isCompleted || Boolean(preservedSlotKeys?.[slotKey])
        const preservedSlot = existingDay?.[slotId]

        if (isFixedForRun && preservedSlot?.recipe) {
          const r = preservedSlot.recipe
          const stillSafe = evaluateRecipeHardEligibility(r, constraints).eligible
          planDays[dayName][slotId] = {
            ...preservedSlot,
            planItemId: preservedSlot.planItemId || `plan-${startMonday}-${dayName}-${slotId}`,
            locked: isLocked,
            completed: isCompleted,
            constraintWarning: !stillSafe,
          }
          usedRecipeIds.add(r.id)
          const g = r.mainIngredientGroup || 'vegetables_greens'
          weekCounts.groupCounts[g] = (weekCounts.groupCounts[g] || 0) + 1
          weekCounts.cuisineCounts[r.cuisine] = (weekCounts.cuisineCounts[r.cuisine] || 0) + 1
        }
      }
    }

    // Helper: pick best recipe across relaxation tiers for an open slot
    const runAllocation = () => {
      for (let dIdx = 0; dIdx < DAYS_OF_WEEK.length; dIdx += 1) {
        const dayName = DAYS_OF_WEEK[dIdx]
        const dayState = {
          cuisinesUsedToday: [],
          methodsUsedToday: [],
          eggMealsToday: 0,
          lunchIsRice: false,
        }

        // Seed dayState from locked/completed slots already on that day
        for (const slotId of activeSlots) {
          const fixed = planDays[dayName][slotId]
          if (fixed?.recipe) {
            dayState.cuisinesUsedToday.push(fixed.recipe.cuisine)
            dayState.methodsUsedToday.push(fixed.recipe.cookingMethod)
            if (fixed.recipe.mainIngredientGroup === 'egg_centred') dayState.eggMealsToday += 1
            if (slotId === 'lunch' && isRiceDish(fixed.recipe)) dayState.lunchIsRice = true
          }
        }

        for (const slotId of activeSlots) {
          if (planDays[dayName][slotId]?.recipe) {
            weekCounts.lastDayCuisineBySlot[slotId] = planDays[dayName][slotId].recipe.cuisine
            continue
          }

          const fullPool = eligiblePoolsBySlot[slotId] || []
          const unusedPool = fullPool.filter((r) => !usedRecipeIds.has(r.id))
          let candidatePool = unusedPool
          let isRepeatedOptIn = false

          if (candidatePool.length === 0) {
            if (constraints.allowRepeatsOptIn && fullPool.length > 0) {
              candidatePool = fullPool
              isRepeatedOptIn = true
              repeatCount += 1
            } else {
              // HONEST GAP STATE: never violate allergy/diet or silently repeat
              planDays[dayName][slotId] = {
                planItemId: `plan-${startMonday}-${dayName}-${slotId}`,
                status: 'gap',
                recipe: null,
                recipeId: null,
                portionMultiplier: 1,
                locked: false,
                completed: false,
                gapInfo: {
                  slotId,
                  day: dayName,
                  availableCount: fullPool.length,
                  neededCount: DAYS_OF_WEEK.length,
                  reason: `Only ${fullPool.length} eligible ${constraints.foodPreference} ${slotId} recipes available under active constraints; ${DAYS_OF_WEEK.length} distinct recipes needed.`,
                },
              }
              gaps.push({
                day: dayName,
                slotId,
                availableCount: fullPool.length,
                neededCount: DAYS_OF_WEEK.length,
              })
              continue
            }
          }

          // Strict relaxation cascade when selecting best candidate
          const relaxFlags = {
            relaxSoftCuisineMethod: false,
            relaxIngredientCaps: false,
            relaxSoftPrep: false,
          }

          const scorePool = (flags) =>
            candidatePool
              .map((recipe) => ({
                recipe,
                score: scoreCandidate({
                  recipe,
                  slotId,
                  dayIndex: dIdx,
                  dayState,
                  weekCounts,
                  slotCuisinePoolSizes: slotCuisinePoolSizesBySlot[slotId],
                  constraints,
                  affinity,
                  slotBudget: targets?.slotBudgets?.[slotId],
                  relaxFlags: flags,
                  tieJitter: rng() * 8,
                }),
              }))
              .sort((a, b) => b.score - a.score || a.recipe.id.localeCompare(b.recipe.id))

          let ranked = scorePool(relaxFlags)
          if (ranked[0]?.score < -30) {
            relaxFlags.relaxSoftCuisineMethod = true
            relaxationsApplied.add('soft_cuisine_method_spacing')
            ranked = scorePool(relaxFlags)
          }
          if (ranked[0]?.score < -45) {
            relaxFlags.relaxIngredientCaps = true
            relaxationsApplied.add('soft_ingredient_group_caps')
            ranked = scorePool(relaxFlags)
          }
          if (ranked[0]?.score < -60 && constraints.softPrepMinutes) {
            relaxFlags.relaxSoftPrep = true
            relaxationsApplied.add('soft_prep_time_preference')
            ranked = scorePool(relaxFlags)
          }

          const picked = ranked[0].recipe
          usedRecipeIds.add(picked.id)
          const g = picked.mainIngredientGroup || 'vegetables_greens'
          weekCounts.groupCounts[g] = (weekCounts.groupCounts[g] || 0) + 1
          weekCounts.cuisineCounts[picked.cuisine] =
            (weekCounts.cuisineCounts[picked.cuisine] || 0) + 1
          weekCounts.lastDayCuisineBySlot[slotId] = picked.cuisine
          dayState.cuisinesUsedToday.push(picked.cuisine)
          dayState.methodsUsedToday.push(picked.cookingMethod)
          if (picked.mainIngredientGroup === 'egg_centred') dayState.eggMealsToday += 1
          if (slotId === 'lunch' && isRiceDish(picked)) dayState.lunchIsRice = true

          planDays[dayName][slotId] = {
            planItemId: `plan-${startMonday}-${dayName}-${slotId}`,
            status: 'filled',
            recipeId: picked.id,
            recipe: picked,
            portionMultiplier: 1,
            locked: false,
            completed: false,
            userSelected: false,
            autoGenerated: true,
            isRepeatedOptIn,
            selectionReasons: [
              `Fits ${slotId} budget (${picked.nutrition?.perServingDisplay?.energyKcal} kcal/serv)`,
              `${picked.cuisineLabel}`,
            ],
            updatedAt: new Date().toISOString(),
          }
        }
      }
    }

    runAllocation()

    // Day fitting + 1-swap calorie repair if needed
    const daySummaries = {}
    const preferredTol = targets?.toleranceBands?.preferredPct ?? 0.05
    const relaxedTol = targets?.toleranceBands?.relaxedPct ?? 0.1

    for (const dayName of DAYS_OF_WEEK) {
      let fitResult = fitDayPortions({
        dayMeals: planDays[dayName],
        activeSlots,
        dailyTargetKcal: targets.dailyTargetKcal,
        tolerancePct: preferredTol,
        slotBudgets: targets.slotBudgets,
      })

      if (!fitResult.withinTolerance) {
        // Attempt targeted 1-swap on highest error unlocked slot using unused eligible pool
        for (const slotId of activeSlots) {
          const currentSlot = planDays[dayName][slotId]
          if (!currentSlot?.recipe || currentSlot.locked || currentSlot.completed) continue
          const unused = (eligiblePoolsBySlot[slotId] || []).filter(
            (r) => !usedRecipeIds.has(r.id),
          )
          if (unused.length === 0) break

          const currentKcal = fitResult.totals.raw.energyKcal || 0
          const needMore = currentKcal < targets.dailyTargetKcal
          const repairCandidates = unused.filter((cand) => {
            const cKcal = cand.nutrition?.perServingRaw?.energyKcal || 0
            const prevKcal = currentSlot.recipe.nutrition?.perServingRaw?.energyKcal || 0
            return needMore ? cKcal > prevKcal + 40 : cKcal < prevKcal - 40
          })
          const better =
            repairCandidates.length > 0
              ? repairCandidates
                  .map((cand) => ({
                    cand,
                    score: scoreCandidate({
                      recipe: cand,
                      slotId,
                      dayIndex: DAYS_OF_WEEK.indexOf(dayName),
                      dayState: { cuisinesUsedToday: [], methodsUsedToday: [], eggMealsToday: 0, lunchIsRice: false },
                      weekCounts,
                      slotCuisinePoolSizes: slotCuisinePoolSizesBySlot[slotId],
                      constraints,
                      affinity,
                      slotBudget: targets?.slotBudgets?.[slotId],
                      relaxFlags: { relaxSoftCuisineMethod: true, relaxIngredientCaps: false, relaxSoftPrep: false },
                      tieJitter: 0,
                    }),
                  }))
                  .sort((a, b) => b.score - a.score || a.cand.id.localeCompare(b.cand.id))[0].cand
              : null

          if (better) {
            usedRecipeIds.delete(currentSlot.recipe.id)
            usedRecipeIds.add(better.id)
            currentSlot.recipe = better
            currentSlot.recipeId = better.id
            fitResult = fitDayPortions({
              dayMeals: planDays[dayName],
              activeSlots,
              dailyTargetKcal: targets.dailyTargetKcal,
              tolerancePct: preferredTol,
              slotBudgets: targets.slotBudgets,
            })
            if (fitResult.withinTolerance) break
          }
        }
      }

      if (!fitResult.withinTolerance && fitResult.deviationPct <= relaxedTol) {
        relaxationsApplied.add('calorie_tolerance_band_10pct')
      }

      daySummaries[dayName] = {
        ...fitResult.totals,
        targetKcal: targets.dailyTargetKcal,
        deviationPct: fitResult.deviationPct,
        withinPreferredTolerance: fitResult.deviationPct <= preferredTol,
        withinRelaxedTolerance: fitResult.deviationPct <= relaxedTol,
      }
    }

    // Weekly summary metrics
    const dayTotalsList = DAYS_OF_WEEK.map((d) => daySummaries[d])
    const filledDays = dayTotalsList.filter((d) => d.mealCount > 0)
    const divisor = Math.max(1, filledDays.length)
    const weeklyAvgKcal = Math.round(
      filledDays.reduce((s, d) => s + (d.raw.energyKcal || 0), 0) / divisor,
    )
    const weeklyAvgProtein =
      Math.round((filledDays.reduce((s, d) => s + (d.raw.proteinG || 0), 0) / divisor) * 10) / 10
    const weeklyAvgCarbs =
      Math.round((filledDays.reduce((s, d) => s + (d.raw.carbsG || 0), 0) / divisor) * 10) / 10
    const weeklyAvgFat =
      Math.round((filledDays.reduce((s, d) => s + (d.raw.fatG || 0), 0) / divisor) * 10) / 10
    const weeklyAvgFibre =
      Math.round((filledDays.reduce((s, d) => s + (d.raw.fibreG || 0), 0) / divisor) * 10) / 10

    const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now()

    return {
      plan: {
        version: 2,
        weekStartDate: startMonday,
        algorithmVersion: PLAN_ALGORITHM_VERSION,
        seed,
        activeSlots,
        generatedAt: new Date().toISOString(),
        days: planDays,
        daySummaries,
        weeklySummary: {
          averageDaily: {
            energyKcal: weeklyAvgKcal,
            proteinG: weeklyAvgProtein,
            carbsG: weeklyAvgCarbs,
            fatG: weeklyAvgFat,
            fibreG: weeklyAvgFibre,
          },
          targetKcal: targets.dailyTargetKcal,
          weeklyDeviationPct:
            targets.dailyTargetKcal > 0
              ? Math.round(
                  (Math.abs(weeklyAvgKcal - targets.dailyTargetKcal) /
                    targets.dailyTargetKcal) *
                    1000,
                ) / 1000
              : 0,
          distinctRecipesCount: usedRecipeIds.size,
          distinctCuisinesCount: Object.keys(weekCounts.cuisineCounts).length,
          distinctIngredientGroupsCount: Object.keys(weekCounts.groupCounts).length,
          repeatCount,
          gapCount: gaps.length,
        },
        constraintSnapshot: constraints,
      },
      diagnostics: {
        generatorId: this.id,
        algorithmVersion: PLAN_ALGORITHM_VERSION,
        durationMs: Math.round((t1 - t0) * 100) / 100,
        poolDiagnosticsBySlot,
        degradationBySlot,
        relaxations: Array.from(relaxationsApplied),
        gaps,
        affinity,
        targetsSummary: {
          dailyTargetKcal: targets.dailyTargetKcal,
          effectiveGoal: targets.effectiveGoal,
          isUnderAge: targets.isUnderAge,
        },
      },
    }
  },
}

/**
 * Recompute all daySummaries and weeklySummary for a plan after single-slot edits,
 * portion updates, or swaps (pure, matches from-scratch summation).
 */
export function recomputePlanSummaries(plan, targets) {
  if (!plan || !plan.days) return plan
  const activeSlots = plan.activeSlots || ['breakfast', 'lunch', 'snack', 'dinner']
  const daySummaries = {}
  const usedIds = new Set()
  const cuisines = new Set()
  const groups = new Set()
  let gapCount = 0

  const preferredTol = targets?.toleranceBands?.preferredPct ?? 0.05
  const relaxedTol = targets?.toleranceBands?.relaxedPct ?? 0.1
  const targetKcal = targets?.dailyTargetKcal || plan.weeklySummary?.targetKcal || 2000

  for (const dayName of DAYS_OF_WEEK) {
    const dayMeals = plan.days[dayName] || {}
    const scaledList = []
    for (const slotId of activeSlots) {
      const slot = dayMeals[slotId]
      if (!slot) continue
      if (slot.status === 'gap' || !slot.recipe) {
        gapCount += 1
        continue
      }
      usedIds.add(slot.recipe.id)
      cuisines.add(slot.recipe.cuisine)
      if (slot.recipe.mainIngredientGroup) groups.add(slot.recipe.mainIngredientGroup)
      scaledList.push({
        recipeName: slot.recipe.name,
        nutrition: scaleRecipeNutrition(slot.recipe.nutrition, slot.portionMultiplier || 1),
      })
    }

    const totals = aggregateMealNutritionList(scaledList)
    const kcal = totals.raw.energyKcal || 0
    const deviationPct = targetKcal > 0 ? Math.abs(kcal - targetKcal) / targetKcal : 0

    daySummaries[dayName] = {
      ...totals,
      targetKcal,
      deviationPct: Math.round(deviationPct * 1000) / 1000,
      withinPreferredTolerance: deviationPct <= preferredTol,
      withinRelaxedTolerance: deviationPct <= relaxedTol,
    }
  }

  const dayTotalsList = DAYS_OF_WEEK.map((d) => daySummaries[d])
  const filledDays = dayTotalsList.filter((d) => d.mealCount > 0)
  const divisor = Math.max(1, filledDays.length)
  const avgKcal = Math.round(
    filledDays.reduce((s, d) => s + (d.raw.energyKcal || 0), 0) / divisor,
  )

  return {
    ...plan,
    daySummaries,
    weeklySummary: {
      ...(plan.weeklySummary || {}),
      averageDaily: {
        energyKcal: avgKcal,
        proteinG:
          Math.round((filledDays.reduce((s, d) => s + (d.raw.proteinG || 0), 0) / divisor) * 10) /
          10,
        carbsG:
          Math.round((filledDays.reduce((s, d) => s + (d.raw.carbsG || 0), 0) / divisor) * 10) /
          10,
        fatG:
          Math.round((filledDays.reduce((s, d) => s + (d.raw.fatG || 0), 0) / divisor) * 10) /
          10,
        fibreG:
          Math.round((filledDays.reduce((s, d) => s + (d.raw.fibreG || 0), 0) / divisor) * 10) /
          10,
      },
      targetKcal,
      weeklyDeviationPct:
        targetKcal > 0
          ? Math.round((Math.abs(avgKcal - targetKcal) / targetKcal) * 1000) / 1000
          : 0,
      distinctRecipesCount: usedIds.size,
      distinctCuisinesCount: cuisines.size,
      distinctIngredientGroupsCount: groups.size,
      gapCount,
    },
  }
}

/**
 * Regenerate a single day while preserving locked/completed slots and avoiding duplicates already on other days.
 */
export function regenerateSingleDay({
  plan,
  dayName,
  recipes,
  targets,
  profile = {},
  preferences = {},
  settings = {},
  seed = Date.now(),
}) {
  if (!plan || !plan.days || !plan.days[dayName]) return { plan, diagnostics: null }

  const preservedSlotKeys = {}
  const activeSlots = plan.activeSlots || ['breakfast', 'lunch', 'snack', 'dinner']
  for (const d of DAYS_OF_WEEK) {
    if (d === dayName) continue
    for (const s of activeSlots) {
      if (plan.days[d]?.[s]?.recipe) {
        preservedSlotKeys[`${d}__${s}`] = true
      }
    }
  }

  return DeterministicPlanGenerator.generate({
    weekStartDate: plan.weekStartDate,
    profile,
    preferences,
    settings,
    targets,
    recipes,
    preservedSlotKeys,
    existingPlan: plan,
    seed,
  })
}
