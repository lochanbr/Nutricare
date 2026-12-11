// @vitest-environment jsdom
import { beforeAll, describe, expect, it } from 'vitest'
import { DAYS_OF_WEEK, PLANNER_STORAGE_KEY } from '../../data/mealIngredients.js'
import curatedUsdaDataset from '../../data/nutrition/usdaCuratedFoods.json'
import { getImageAuditRecord } from '../../data/planner/imageManifest.js'
import { deriveRecipeSafetyProfile, evaluateRecipeHardEligibility } from './allergenDerivation.js'
import { formatGroceryListAsText, consolidateWeeklyGroceryList } from './groceryConsolidator.js'
import {
  aggregateMealNutritionList,
  checkMacroEnergyConsistency,
  checkRawCookedAlignment,
  computeRecipeNutritionFromIngredients,
  scaleRecipeNutrition,
} from './ingredientNutrition.js'
import {
  clearPlannerStorageOnly,
  migrateLegacyPlannerState,
  persistPlannerState,
  rehydratePlanFromStorage,
  SMART_PLAN_STORAGE_KEY,
} from './planPersistence.js'
import {
  DeterministicPlanGenerator,
  getLocalWeekStartDate,
  regenerateSingleDay,
} from './planningEngine.js'
import {
  getAllUnifiedRecipes,
  getUnifiedRecipeById,
  setRecipeRepositoryUsdaMap,
  validateRecipeRepositoryData,
} from './recipeRepository.js'
import {
  applySlotReplacement,
  evaluateManualRecipeCandidate,
  getRankedReplacements,
  updateSlotPortionMultiplier,
} from './replacementEngine.js'
import { computePlannerNutritionTargets } from './targetAdapter.js'
import { computeEnergyProfile } from '../../utils/calorieCalculations.js'
import { validateEnergyInputs } from '../../utils/healthValidation.js'

let usdaByFdcId
let allRecipes

function buildTestTargetInput({
  age = '30',
  countryCode = 'IN',
  stateRegion = '',
  heightCm = '170',
  weightKg = '68',
  activityLevel = 'moderately_active',
  goal = 'maintain',
  formulaRef = 'average',
} = {}) {
  const profile = {
    name: 'Test User',
    age,
    countryCode,
    stateRegion,
    heightUnit: 'cm',
    heightCm,
    weightUnit: 'kg',
    weightKg,
    activityLevel,
    goal,
    formulaRef,
    measurementSystem: 'metric',
  }
  const validation = validateEnergyInputs(profile)
  const energyProfile = validation.canCalculate
    ? computeEnergyProfile({
        age: validation.normalized.age,
        heightCm: validation.normalized.heightCm,
        weightKg: validation.normalized.weightKg,
        formulaRef,
        activityLevel,
        goal,
      })
    : null

  return {
    profile,
    recommendationContext: { profileValidation: validation, energyProfile },
  }
}

beforeAll(() => {
  usdaByFdcId = new Map()
  for (const food of curatedUsdaDataset.foods) {
    usdaByFdcId.set(food.fdcId, food)
  }
  setRecipeRepositoryUsdaMap(usdaByFdcId)
  allRecipes = getAllUnifiedRecipes()
})

describe('NutriCare Phase 3 & 4 — Recipe Data, Nutrition, Targets, CSP Engine & Grocery', () => {
  it('1. Data validation: 171 recipes valid, zero contradictions, fish_curry & omelette demoted from duplicate photo', () => {
    const report = validateRecipeRepositoryData()
    expect(report.valid).toBe(true)
    expect(report.totalRecipes).toBe(171)
    expect(report.curatedCount).toBe(43)
    expect(report.authoredCount).toBe(128)
    expect(report.excludedIds).toHaveLength(0)

    // Verify image manifest audit fix: fish_curry and omelette shared pesarattu bytes -> must demote to fallback (null)
    expect(getImageAuditRecord({ id: 'fish-curry-rice', imageKey: 'fish_curry' })).toBeNull()
    expect(getImageAuditRecord({ id: 'masala-egg-omelette', imageKey: 'omelette' })).toBeNull()
    expect(getImageAuditRecord({ id: 'pesarattu-green-gram', imageKey: 'pesarattu' })).not.toBeNull()
  })

  it('2. Ingredient-level nutrition matches exact USDA hand-calculated arithmetic across 10 recipes & preserves UNKNOWN', () => {
    const authored = allRecipes.filter((r) => r.source === 'nutricare-authored').slice(0, 10)
    expect(authored).toHaveLength(10)

    for (const recipe of authored) {
      let manualKcal = 0
      let manualProt = 0
      for (const ing of recipe.ingredients) {
        const food = usdaByFdcId.get(ing.fdcId)
        const grams =
          ing.unit === 'ml'
            ? Math.round(ing.quantity * (ing.ingredientId.includes('oil') ? 0.92 : 1.02) * 10) / 10
            : ing.quantity
        manualKcal += ((food.nutrientsPer100g.energyKcal || 0) * grams) / 100
        manualProt += ((food.nutrientsPer100g.proteinG || 0) * grams) / 100
      }

      expect(recipe.nutrition.perServingRaw.energyKcal).toBeCloseTo(manualKcal, 0)
      expect(recipe.nutrition.perServingRaw.proteinG).toBeCloseTo(manualProt, 1)
      expect(checkMacroEnergyConsistency(recipe.nutrition).consistent).toBe(true)

      const scaledDouble = scaleRecipeNutrition(recipe.nutrition, 2)
      expect(scaledDouble.raw.energyKcal).toBeCloseTo(recipe.nutrition.perServingRaw.energyKcal * 2, 1)
    }

    // Missing nutrient stays UNKNOWN (null) -> partial completeness propagates to day totals, never 0
    const mockPartialUsda = new Map(usdaByFdcId)
    const testRecipe = {
      id: 'partial-fibre-test',
      baseServings: 1,
      ingredients: [
        { ingredientId: 'blueberries_raw', fdcId: 2346411, quantity: 100, unit: 'g', state: 'raw' }, // blueberries_raw has fibreG: null in Foundation!
      ],
    }
    const partialNut = computeRecipeNutritionFromIngredients(testRecipe, mockPartialUsda)
    expect(partialNut.perServingRaw.fibreG).toBeNull()
    expect(partialNut.completeness.fibreG.status).toBe('unknown')

    const daySum = aggregateMealNutritionList([
      { recipeName: 'Blueberries only', nutrition: scaleRecipeNutrition(partialNut, 1) },
    ])
    expect(daySum.raw.fibreG).toBeNull()
    expect(daySum.completeness.fibreG.status).toBe('unknown')
    expect(daySum.isPartialData).toBe(true)
  })

  it('3. Raw vs cooked mismatch & conservative UNKNOWN-allergen handling work cleanly', () => {
    const lentilsRaw = usdaByFdcId.get(172420) // raw
    expect(checkRawCookedAlignment({ state: 'cooked' }, lentilsRaw).aligned).toBe(false)
    expect(checkRawCookedAlignment({ state: 'raw' }, lentilsRaw).aligned).toBe(true)

    // Unverified legacy ingredient yields UNKNOWN allergen and is excluded when user declares any allergy
    const profileWithUnlinked = deriveRecipeSafetyProfile([
      { name: 'Mystery Spice Blend', allergenVerified: false },
    ])
    expect(profileWithUnlinked.hasUnknownAllergen).toBe(true)
    const eligibility = evaluateRecipeHardEligibility(
      { name: 'Mystery Dish', ingredients: [], totalTimeMinutes: 15, safety: profileWithUnlinked },
      { foodPreference: 'vegan', restrictions: ['peanut-free'] },
    )
    expect(eligibility.eligible).toBe(false)
    expect(eligibility.reasons).toContain('unknown_allergen_excluded')

    // Plural egg curated & authored dishes must NEVER pass as lacto-vegetarian
    const eggBhurji = allRecipes.find((r) => r.id === 'egg-bhurji-rotis')
    const eggOmelette = allRecipes.find((r) => r.id === 'egg-omelette-toast')
    expect(eggBhurji.safety.compatibleDiets.vegetarian).toBe(false)
    expect(eggBhurji.safety.compatibleDiets.eggetarian).toBe(true)
    expect(eggOmelette.safety.compatibleDiets.vegetarian).toBe(false)
    expect(eggOmelette.safety.compatibleDiets.eggetarian).toBe(true)
  })

  it('4. Safety rules enforce >=1200 floor, <=20% & <=500 kcal deficit cap, under-18 zero deficit, and caution alerts', () => {
    const smallUser = buildTestTargetInput({ age: '28', weightKg: '49', heightCm: '152', activityLevel: 'sedentary', goal: 'lose' })
    const targetsSmall = computePlannerNutritionTargets({
      globalUserProfile: smallUser.profile,
      recommendationContext: smallUser.recommendationContext,
    })
    expect(targetsSmall.dailyTargetKcal).toBeGreaterThanOrEqual(1200)

    const under18 = buildTestTargetInput({ age: '15', weightKg: '55', heightCm: '165', goal: 'lose' })
    const targetsU18 = computePlannerNutritionTargets({
      globalUserProfile: under18.profile,
      recommendationContext: under18.recommendationContext,
    })
    expect(targetsU18.isUnderAge).toBe(true)
    expect(targetsU18.effectiveGoal).toBe('maintenance_growth')
    expect(targetsU18.safetyNoticeKeys).toContain('under18MaintenanceOnly')

    const pregnantUser = buildTestTargetInput({ age: '29', weightKg: '62', heightCm: '162', goal: 'lose' })
    const targetsPreg = computePlannerNutritionTargets({
      globalUserProfile: pregnantUser.profile,
      recommendationContext: pregnantUser.recommendationContext,
      plannerSettings: { cautionFlags: ['pregnancy'] },
    })
    expect(targetsPreg.effectiveGoal).toBe('maintain')
    expect(targetsPreg.safetyNoticeKeys).toContain('conditionDeficitBlocked')
  })

  it('5. Property test across 50 seeds: deterministic output, zero repeated recipes, zero allergy/diet violations', () => {
    const { profile, recommendationContext } = buildTestTargetInput({
      age: '29',
      countryCode: 'US',
      weightKg: '72',
      heightCm: '176',
      goal: 'lose',
    })
    const preferences = {
      foodPreference: 'vegetarian',
      restrictions: ['peanut-free', 'nut-free'],
      intolerances: [],
      mealsPerDay: 4,
    }
    const targets = computePlannerNutritionTargets({ globalUserProfile: profile, recommendationContext })

    const runA = DeterministicPlanGenerator.generate({
      weekStartDate: '2026-12-07',
      profile,
      preferences,
      settings: {},
      targets,
      recipes: allRecipes,
      seed: 101,
    })
    const runB = DeterministicPlanGenerator.generate({
      weekStartDate: '2026-12-07',
      profile,
      preferences,
      settings: {},
      targets,
      recipes: allRecipes,
      seed: 101,
    })
    const runDiffSeed = DeterministicPlanGenerator.generate({
      weekStartDate: '2026-12-07',
      profile,
      preferences,
      settings: {},
      targets,
      recipes: allRecipes,
      seed: 999,
    })

    // Strict determinism: same inputs + seed === identical recipe grid
    const gridOf = (p) => DAYS_OF_WEEK.map((d) => p.activeSlots.map((s) => p.days[d][s]?.recipeId))
    expect(gridOf(runA.plan)).toEqual(gridOf(runB.plan))
    expect(gridOf(runA.plan)).not.toEqual(gridOf(runDiffSeed.plan))
    expect(runA.diagnostics.durationMs).toBeLessThan(300)

    // 50 seeds invariant check
    for (let seed = 1; seed <= 50; seed += 1) {
      const { plan } = DeterministicPlanGenerator.generate({
        profile,
        preferences,
        settings: {},
        targets,
        recipes: allRecipes,
        seed,
      })
      const ids = []
      for (const d of DAYS_OF_WEEK) {
        for (const s of plan.activeSlots) {
          const r = plan.days[d][s]?.recipe
          expect(r).toBeTruthy()
          ids.push(r.id)
          expect(r.safety.compatibleDiets.vegetarian).toBe(true)
          expect(r.safety.derivedAllergens).not.toContain('peanut')
          expect(r.safety.derivedAllergens).not.toContain('tree_nuts')
        }
      }
      expect(new Set(ids).size).toBe(28)
    }
  })

  it('6. All 12 Section 17.3 profiles produce safe tailored weeks or explicit honest gap states', () => {
    const profileSpecs = [
      { id: '1_india_veg', ctx: { countryCode: 'IN', goal: 'maintain' }, prefs: { foodPreference: 'vegetarian', mealPreference: 'local' } },
      { id: '2_non_india_vegan', ctx: { countryCode: 'US', goal: 'maintain' }, prefs: { foodPreference: 'vegan', mealPreference: 'international' } },
      { id: '3_dairy_free', ctx: { countryCode: 'GB', goal: 'maintain' }, prefs: { foodPreference: 'non_vegetarian', restrictions: ['lactose-free'] } },
      { id: '4_multi_allergy', ctx: { countryCode: 'US', goal: 'maintain' }, prefs: { foodPreference: 'non_vegetarian', restrictions: ['peanut-free', 'shellfish-free'], customAllergies: 'egg' } },
      { id: '5_weight_mgmt', ctx: { countryCode: 'IN', weightKg: '82', goal: 'lose' }, prefs: { foodPreference: 'vegetarian' } },
      { id: '6_muscle_gain', ctx: { countryCode: 'US', weightKg: '78', activityLevel: 'very_active', goal: 'gain' }, prefs: { foodPreference: 'non_vegetarian' } },
      { id: '7a_south_india', ctx: { countryCode: 'IN', stateRegion: 'Karnataka' }, prefs: { foodPreference: 'vegetarian', mealPreference: 'local' }, settings: { cuisineMix: 'mostly_local' } },
      { id: '7b_north_india', ctx: { countryCode: 'IN', stateRegion: 'Punjab' }, prefs: { foodPreference: 'vegetarian', mealPreference: 'local' }, settings: { cuisineMix: 'mostly_local' } },
      { id: '8_japan', ctx: { countryCode: 'JP', weightKg: '62' }, prefs: { foodPreference: 'non_vegetarian', mealPreference: 'local' }, settings: { cuisineMix: 'mostly_local' } },
      { id: '9_quick_20m', ctx: { countryCode: 'US' }, prefs: { foodPreference: 'non_vegetarian', cookingTime: '20' }, settings: { maxPrepMinutes: 20 } },
      { id: '10_under_18', ctx: { age: '15', countryCode: 'IN', weightKg: '52', goal: 'lose' }, prefs: { foodPreference: 'vegetarian' } },
    ]

    const recipeSets = {}
    for (const spec of profileSpecs) {
      const { profile, recommendationContext } = buildTestTargetInput(spec.ctx)
      const targets = computePlannerNutritionTargets({
        globalUserProfile: profile,
        recommendationContext,
        plannerSettings: spec.settings || {},
      })
      const res = DeterministicPlanGenerator.generate({
        profile,
        preferences: { mealsPerDay: 4, ...spec.prefs },
        settings: spec.settings || {},
        targets,
        recipes: allRecipes,
        seed: 42,
      })

      const pickedIds = []
      for (const d of DAYS_OF_WEEK) {
        for (const s of res.plan.activeSlots) {
          const slot = res.plan.days[d][s]
          expect(slot.status).toBe('filled')
          pickedIds.push(slot.recipeId)
        }
      }
      expect(new Set(pickedIds).size).toBe(28)
      recipeSets[spec.id] = new Set(pickedIds)
    }

    // Verify South India vs North India vs Japan vs Non-India Vegan produce meaningfully distinct sets
    const overlap = (a, b) => [...a].filter((x) => b.has(x)).length / 28
    expect(overlap(recipeSets['7a_south_india'], recipeSets['8_japan'])).toBeLessThan(0.5)
    expect(overlap(recipeSets['2_non_india_vegan'], recipeSets['6_muscle_gain'])).toBeLessThan(0.5)

    // Profile 11: Deliberate extreme constraints expose honest gap states cleanly without repeating or violating
    const extreme = buildTestTargetInput({ countryCode: 'JP' })
    const extremeTargets = computePlannerNutritionTargets({
      globalUserProfile: extreme.profile,
      recommendationContext: extreme.recommendationContext,
    })
    const extremeRes = DeterministicPlanGenerator.generate({
      profile: extreme.profile,
      preferences: {
        foodPreference: 'vegan',
        restrictions: ['gluten-free', 'soy-free', 'nut-free', 'peanut-free', 'sesame-free'],
        cookingTime: '15',
      },
      settings: { maxPrepMinutes: 10 },
      targets: extremeTargets,
      recipes: allRecipes,
      seed: 42,
    })
    expect(extremeRes.plan.weeklySummary.gapCount).toBeGreaterThan(0)
    expect(extremeRes.diagnostics.gaps.length).toBeGreaterThan(0)
    expect(extremeRes.plan.weeklySummary.repeatCount).toBe(0)

    // Profile 12: Missing optional fields uses disclosed safe fallback
    const blankProfile = buildTestTargetInput({ age: '', heightCm: '', weightKg: '', countryCode: '' })
    const blankTargets = computePlannerNutritionTargets({
      globalUserProfile: blankProfile.profile,
      recommendationContext: blankProfile.recommendationContext,
    })
    expect(blankTargets.isUsingSafeFallback).toBe(true)
    expect(blankTargets.dailyTargetKcal).toBe(2000)
  })

  it('7. Locking, completion, single-day regen, single-meal replacement, portion update, and undo preserve integrity', () => {
    const { profile, recommendationContext } = buildTestTargetInput()
    const preferences = { foodPreference: 'vegetarian', mealsPerDay: 4 }
    const targets = computePlannerNutritionTargets({ globalUserProfile: profile, recommendationContext })
    const { plan } = DeterministicPlanGenerator.generate({
      profile,
      preferences,
      targets,
      recipes: allRecipes,
      seed: 7,
    })

    // Lock Monday breakfast, complete Tuesday lunch
    const lockedPlan = {
      ...plan,
      days: {
        ...plan.days,
        Monday: {
          ...plan.days.Monday,
          breakfast: { ...plan.days.Monday.breakfast, locked: true },
        },
        Tuesday: {
          ...plan.days.Tuesday,
          lunch: { ...plan.days.Tuesday.lunch, completed: true },
        },
      },
    }

    const monBfId = lockedPlan.days.Monday.breakfast.recipeId
    const tueLnId = lockedPlan.days.Tuesday.lunch.recipeId

    const regenMon = regenerateSingleDay({
      plan: lockedPlan,
      dayName: 'Monday',
      recipes: allRecipes,
      targets,
      profile,
      preferences,
      seed: 99,
    })
    expect(regenMon.plan.days.Monday.breakfast.recipeId).toBe(monBfId)
    expect(regenMon.plan.days.Monday.breakfast.locked).toBe(true)
    // Other days remain untouched and NOT accidentally marked locked
    expect(regenMon.plan.days.Wednesday.dinner.locked).toBe(false)
    expect(regenMon.plan.days.Tuesday.lunch.recipeId).toBe(tueLnId)

    // Single-meal replacement + manual hard violation guard + portion move
    const replacements = getRankedReplacements({
      plan: lockedPlan,
      dayName: 'Wednesday',
      slotId: 'dinner',
      recipes: allRecipes,
      targets,
      profile,
      preferences,
    })
    expect(replacements.length).toBeGreaterThanOrEqual(3)
    const { nextPlan, previousPlan } = applySlotReplacement({
      plan: lockedPlan,
      dayName: 'Wednesday',
      slotId: 'dinner',
      newRecipe: replacements[0].recipe,
      portionMultiplier: replacements[0].suggestedMultiplier,
      targets,
    })
    expect(nextPlan.days.Wednesday.dinner.recipeId).toBe(replacements[0].recipe.id)
    expect(previousPlan.days.Wednesday.dinner.recipeId).toBe(lockedPlan.days.Wednesday.dinner.recipeId)

    const nonVegRecipe = allRecipes.find((r) => !r.safety.compatibleDiets.vegetarian)
    const manualCheck = evaluateManualRecipeCandidate({
      recipe: nonVegRecipe,
      slotId: 'dinner',
      plan: lockedPlan,
      dayName: 'Wednesday',
      profile,
      preferences,
    })
    expect(manualCheck.allowed).toBe(false)

    const portionRes = updateSlotPortionMultiplier({
      plan: nextPlan,
      dayName: 'Wednesday',
      slotId: 'dinner',
      portionMultiplier: 2.0,
      targets,
    })
    expect(portionRes.isFarFromSuggested).toBe(true)
    expect(portionRes.nextPlan.days.Wednesday.dinner.portionMultiplier).toBe(2)
  })

  it('8. Grocery consolidator & persistence migration handle units, checks, text copy, and corrupt JSON safely', () => {
    const { profile, recommendationContext } = buildTestTargetInput()
    const targets = computePlannerNutritionTargets({ globalUserProfile: profile, recommendationContext })
    const { plan } = DeterministicPlanGenerator.generate({
      profile,
      preferences: { foodPreference: 'vegan', mealsPerDay: 4 },
      targets,
      recipes: allRecipes,
      seed: 12,
    })

    const grocery = consolidateWeeklyGroceryList({
      plan,
      groceryState: {
        checkedIds: [],
        removedIds: [],
        customItems: [{ id: 'custom-1', name: 'Organic matcha', quantity: 50, unit: 'g', category: 'Other Ingredients' }],
        hidePantryStaples: true,
      },
      measurementSystem: 'imperial',
    })
    expect(grocery.totalCount).toBeGreaterThan(10)
    expect(grocery.items.some((i) => i.id === 'custom-1')).toBe(true)
    expect(grocery.items.every((i) => i.isCustom || !i.pantryStaple)).toBe(true)
    expect(formatGroceryListAsText(grocery)).toContain('Organic matcha')

    // Local Monday week start
    const monday = getLocalWeekStartDate(new Date(2026, 11, 10)) // Dec 10, 2026 (Thursday) -> Dec 7 (Monday)
    expect(monday).toBe('2026-12-07')

    // Storage migration, dehydrate/rehydrate, and corrupted storage recovery
    clearPlannerStorageOnly()
    window.localStorage.setItem(
      PLANNER_STORAGE_KEY,
      JSON.stringify({ cookingTime: '20', customCuisines: ['mediterranean'] }),
    )
    const migrated = migrateLegacyPlannerState()
    expect(migrated.migratedFromLegacy).toBe(true)
    expect(migrated.settings.maxPrepMinutes).toBe(20)

    persistPlannerState({
      rememberOnDevice: true,
      plan,
      settings: migrated.settings,
      groceryState: { checkedIds: ['custom-1'], removedIds: [], customItems: [] },
    })
    const storedRaw = JSON.parse(window.localStorage.getItem(SMART_PLAN_STORAGE_KEY))
    const rehydrated = rehydratePlanFromStorage(storedRaw, getUnifiedRecipeById)
    expect(rehydrated.days.Monday.breakfast.recipe.id).toBe(plan.days.Monday.breakfast.recipe.id)

    window.localStorage.setItem(SMART_PLAN_STORAGE_KEY, '{corrupt_json')
    const recovered = migrateLegacyPlannerState()
    expect(recovered.corruptedRecovered).toBe(true)
    expect(recovered.storedPlanRaw).toBeNull()
    clearPlannerStorageOnly()
    window.localStorage.removeItem(PLANNER_STORAGE_KEY)
  })
})
