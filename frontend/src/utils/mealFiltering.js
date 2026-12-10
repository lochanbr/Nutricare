import { DAYS_OF_WEEK } from '../data/mealIngredients.js'

const DIET_ALLOW_MAP = {
  vegan: ['vegan'],
  vegetarian: ['vegan', 'vegetarian'],
  eggetarian: ['vegan', 'vegetarian', 'eggetarian'],
  non_vegetarian: ['vegan', 'vegetarian', 'eggetarian', 'non_vegetarian'],
}

const RESTRICTION_ALLERGEN_MAP = {
  'lactose-free': ['dairy'],
  'gluten-free': ['gluten'],
  'nut-free': ['nuts', 'tree nuts', 'almonds', 'walnuts'],
  'peanut-free': ['peanuts', 'peanut', 'groundnut'],
  'soy-free': ['soy', 'soya'],
}

/**
 * Strictly checks dietary preference, restrictions, and custom allergy keywords.
 * Never allows a meal that contains any declared allergen or restriction match.
 */
export function isMealSafeForPreferences(meal, prefs) {
  if (!meal || !prefs) return false

  const allowedDiets = DIET_ALLOW_MAP[prefs.foodPreference] || DIET_ALLOW_MAP.vegetarian
  if (!allowedDiets.includes(meal.dietType)) {
    return false
  }

  const mealAllergens = (meal.allergens || []).map((a) => a.toLowerCase())
  const ingredientText = (meal.ingredients || [])
    .map((i) => i.name.toLowerCase())
    .join(' ')
  const mealText = `${meal.name.toLowerCase()} ${mealAllergens.join(' ')} ${ingredientText}`

  for (const restriction of prefs.restrictions || []) {
    const blockedTerms = RESTRICTION_ALLERGEN_MAP[restriction] || []
    if (
      blockedTerms.some(
        (term) => mealAllergens.includes(term) || mealText.includes(term),
      )
    ) {
      return false
    }
  }

  const customTerms = String(prefs.customAllergies || '')
    .split(/[,;\n]/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

  for (const term of customTerms) {
    if (mealText.includes(term)) {
      return false
    }
  }

  return true
}

/**
 * Checks cuisine, cooking time, and budget preferences.
 */
export function matchesLifestyleFilters(
  meal,
  prefs,
  { ignoreCuisine = false, ignoreBudget = false, ignoreTime = false } = {},
) {
  if (!ignoreCuisine && prefs.mealPreference && prefs.mealPreference !== 'mixed' && prefs.mealPreference !== 'custom') {
    if (meal.cuisine !== prefs.mealPreference && meal.cuisine !== 'mixed') {
      return false
    }
  }

  if (!ignoreTime && prefs.cookingTime && prefs.cookingTime !== 'flexible') {
    const maxMins = Number(prefs.cookingTime)
    if (Number.isFinite(maxMins) && meal.prepTimeMinutes > maxMins) {
      return false
    }
  }

  if (!ignoreBudget && (prefs.studentMode || prefs.budget === 'budget')) {
    if (meal.budgetTier !== 'budget' && meal.estimatedCostInr > 65) {
      return false
    }
  }

  return true
}

/**
 * Returns eligible meals for a given slot while strictly enforcing allergy & diet rules.
 * Falls back gracefully ONLY on soft constraints (cuisine/time/budget) when exact pool is empty,
 * NEVER relaxing dietary or allergy safety filters.
 */
export function getEligibleMealsForSlot(meals, category, prefs) {
  const inSlot = meals.filter(
    (meal) => meal.category === category && isMealSafeForPreferences(meal, prefs),
  )

  const strictMatches = inSlot.filter((meal) =>
    matchesLifestyleFilters(meal, prefs),
  )
  if (strictMatches.length > 0) return strictMatches

  // Relax soft cuisine/time preference while keeping diet, allergies, and student budget if possible
  const budgetSoftMatches = inSlot.filter((meal) =>
    matchesLifestyleFilters(meal, prefs, { ignoreCuisine: true, ignoreTime: true }),
  )
  if (budgetSoftMatches.length > 0) return budgetSoftMatches

  return inSlot
}

/**
 * Generates a 7-day meal plan (Monday–Sunday) rotating eligible meals cleanly.
 */
export function generateWeeklyPlan(meals, prefs) {
  const slots = ['breakfast', 'lunch', 'snack', 'dinner']
  const pools = Object.fromEntries(
    slots.map((slot) => [slot, getEligibleMealsForSlot(meals, slot, prefs)]),
  )

  const plan = {}
  DAYS_OF_WEEK.forEach((day, dayIndex) => {
    plan[day] = {}
    slots.forEach((slot, slotIdx) => {
      const pool = pools[slot]
      if (pool.length === 0) {
        plan[day][slot] = null
      } else {
        // Offset rotation by slotIdx so days vary naturally
        const pick = pool[(dayIndex + slotIdx) % pool.length]
        plan[day][slot] = pick
      }
    })
  })

  return plan
}

/**
 * Finds Smart Food Swap alternatives for a meal, sorted by nutritional similarity
 * (closest calories & protein) while strictly enforcing dietary & allergy filters.
 */
export function getSmartSwapAlternatives(originalMeal, allMeals, prefs) {
  if (!originalMeal) return []

  const candidates = allMeals.filter(
    (meal) =>
      meal.id !== originalMeal.id &&
      meal.category === originalMeal.category &&
      isMealSafeForPreferences(meal, prefs),
  )

  return candidates
    .map((candidate) => {
      const softFit = matchesLifestyleFilters(candidate, prefs)
      const calDiff = Math.abs(candidate.calories - originalMeal.calories)
      const protDiff = Math.abs(candidate.protein - originalMeal.protein) * 8
      const score = (softFit ? 0 : 1000) + calDiff + protDiff
      return { meal: candidate, score, matchesAllPreferences: softFit }
    })
    .sort((a, b) => a.score - b.score)
}
