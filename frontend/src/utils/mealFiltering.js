import { DAYS_OF_WEEK } from '../data/mealIngredients.js'

const DIET_ALLOW_MAP = {
  vegan: ['vegan'],
  vegetarian: ['vegan', 'vegetarian'],
  eggetarian: ['vegan', 'vegetarian', 'eggetarian'],
  pescatarian: ['vegan', 'vegetarian', 'eggetarian', 'pescatarian'],
  non_vegetarian: ['vegan', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian'],
  other: ['vegan', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian'],
}

const RESTRICTION_ALLERGEN_MAP = {
  'lactose-free': ['dairy'],
  'gluten-free': ['gluten'],
  'nut-free': ['nuts', 'tree nuts', 'almonds', 'walnuts', 'cashews'],
  'peanut-free': ['peanuts', 'peanut', 'groundnut'],
  'soy-free': ['soy', 'soya', 'tofu', 'edamame', 'miso'],
  'sesame-free': ['sesame', 'tahini'],
  'shellfish-free': ['fish', 'shellfish', 'seafood', 'salmon'],
}

const DEFAULT_CUISINE_ALIAS = {
  japanese: 'asian',
  italian: 'mediterranean',
  mexican: 'latin_american',
  south: 'indian',
  north: 'indian',
  mixed: 'international',
}

/**
 * Strictly checks dietary preference, allergies, intolerances, religious restrictions,
 * and custom allergy keywords. Never relaxes allergy safety.
 */
export function isMealSafeForPreferences(meal, prefs) {
  if (!meal || !prefs) return false

  const allowedDiets = DIET_ALLOW_MAP[prefs.foodPreference] || DIET_ALLOW_MAP.vegetarian
  if (!allowedDiets.includes(meal.dietType)) {
    return false
  }

  const mealAllergens = (meal.allergens || []).map((a) => a.toLowerCase())
  const intoleranceTags = (meal.intoleranceTags || []).map((t) => t.toLowerCase())
  const ingredientText = (meal.ingredients || [])
    .map((i) => i.name.toLowerCase())
    .join(' ')
  const mealText = `${meal.name.toLowerCase()} ${mealAllergens.join(' ')} ${ingredientText}`

  const combinedRestrictions = [
    ...(prefs.restrictions || []),
    ...(prefs.intolerances || []),
  ]

  for (const restriction of combinedRestrictions) {
    if (restriction === 'legume-light' && intoleranceTags.includes('legumes')) {
      return false
    }
    const blockedTerms = RESTRICTION_ALLERGEN_MAP[restriction] || []
    if (
      blockedTerms.some(
        (term) => mealAllergens.includes(term) || mealText.includes(term),
      )
    ) {
      return false
    }
  }

  const rel = prefs.religiousRestrictions
  if (rel === 'halal') {
    if (mealText.includes('pork') || mealText.includes('bacon') || mealText.includes('ham') || mealText.includes('alcohol') || mealText.includes('wine')) {
      return false
    }
  } else if (rel === 'kosher-style') {
    if (mealText.includes('pork') || mealText.includes('shellfish') || mealText.includes('shrimp') || mealText.includes('crab')) {
      return false
    }
  } else if (rel === 'jain') {
    if (meal.dietType !== 'vegan' && meal.dietType !== 'vegetarian') return false
    if (mealText.includes('onion') || mealText.includes('garlic') || mealText.includes('potato')) {
      return false
    }
  } else if (rel === 'no-beef') {
    if (mealText.includes('beef') || mealText.includes('steak')) return false
  } else if (rel === 'no-pork') {
    if (mealText.includes('pork') || mealText.includes('bacon') || mealText.includes('ham')) return false
  }

  const customAllergyTerms = String(prefs.customAllergies || '')
    .split(/[,;\n]/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length >= 2)

  for (const term of customAllergyTerms) {
    if (mealText.includes(term)) {
      return false
    }
  }

  if (prefs.foodPreference === 'other' && prefs.customFoodPreference) {
    const note = prefs.customFoodPreference.toLowerCase()
    const customAvoidTerms = note
      .replace(/\bavoid\b|\bno\b|\bwithout\b/gi, '')
      .split(/[,;\n]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2)
    if (/\b(avoid|no|without)\b/.test(note)) {
      for (const term of customAvoidTerms) {
        if (mealText.includes(term)) return false
      }
    }
  }

  return true
}

/**
 * Checks whether a meal matches the user's global or local cuisine selection.
 */
export function matchesCuisinePreference(meal, prefs, countryContext = null) {
  const pref = prefs.mealPreference || 'local'
  if (pref === 'international' || pref === 'mixed') {
    return true
  }

  if (pref === 'custom') {
    const customList = Array.isArray(prefs.customCuisines) ? prefs.customCuisines : []
    if (customList.length === 0) return true
    return (
      customList.includes(meal.globalCuisine) ||
      customList.includes(meal.cuisine) ||
      customList.includes(meal.subCuisine)
    )
  }

  if (pref === 'local') {
    const code = countryContext?.countryCode
    if (code && Array.isArray(meal.countryCodes) && meal.countryCodes.includes(code)) {
      return true
    }
    const rawDefault = countryContext?.defaultCuisine || 'indian'
    const mappedDefault = DEFAULT_CUISINE_ALIAS[rawDefault] || rawDefault
    return (
      meal.globalCuisine === mappedDefault ||
      meal.cuisine === rawDefault ||
      meal.cuisine === mappedDefault
    )
  }

  if (pref === 'south' || pref === 'north') {
    return meal.subCuisine === pref || meal.cuisine === pref || meal.cuisine === 'mixed'
  }

  return meal.globalCuisine === pref || meal.cuisine === pref
}

/**
 * Checks cuisine, cooking time, and budget preferences.
 */
export function matchesLifestyleFilters(
  meal,
  prefs,
  { ignoreCuisine = false, ignoreBudget = false, ignoreTime = false, countryContext = null } = {},
) {
  if (!ignoreCuisine && !matchesCuisinePreference(meal, prefs, countryContext)) {
    return false
  }

  if (!ignoreTime && prefs.cookingTime && prefs.cookingTime !== 'flexible') {
    const maxMins = Number(prefs.cookingTime)
    if (Number.isFinite(maxMins) && meal.prepTimeMinutes > maxMins) {
      return false
    }
  }

  if (!ignoreBudget && (prefs.studentMode || prefs.budget === 'low' || prefs.budget === 'budget')) {
    if (meal.budgetTier !== 'low' && meal.budgetTier !== 'budget') {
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
export function getEligibleMealsForSlot(meals, category, prefs, countryContext = null) {
  const inSlot = meals.filter(
    (meal) => meal.category === category && isMealSafeForPreferences(meal, prefs),
  )

  const strictMatches = inSlot.filter((meal) =>
    matchesLifestyleFilters(meal, prefs, { countryContext }),
  )
  if (strictMatches.length > 0) return strictMatches

  const budgetMatches = inSlot.filter((meal) =>
    matchesLifestyleFilters(meal, prefs, {
      ignoreCuisine: true,
      ignoreTime: true,
      countryContext,
    }),
  )
  if (budgetMatches.length > 0) return budgetMatches

  const cuisineMatches = inSlot.filter((meal) =>
    matchesCuisinePreference(meal, prefs, countryContext),
  )
  if (cuisineMatches.length > 0) return cuisineMatches

  return inSlot
}

/**
 * Determines active meal slot IDs based on mealsPerDay (3 or 4).
 */
export function getActiveSlotIds(prefs) {
  return Number(prefs?.mealsPerDay) === 3
    ? ['breakfast', 'lunch', 'dinner']
    : ['breakfast', 'lunch', 'snack', 'dinner']
}

/**
 * Generates a 7-day meal plan (Monday–Sunday) rotating eligible meals cleanly across days.
 */
export function generateWeeklyPlan(meals, prefs, countryContext = null) {
  const slots = ['breakfast', 'lunch', 'snack', 'dinner']
  const pools = Object.fromEntries(
    slots.map((slot) => [slot, getEligibleMealsForSlot(meals, slot, prefs, countryContext)]),
  )

  const plan = {}
  DAYS_OF_WEEK.forEach((day, dayIndex) => {
    plan[day] = {}
    slots.forEach((slot, slotIdx) => {
      const pool = pools[slot]
      if (pool.length === 0) {
        plan[day][slot] = null
      } else {
        const pick = pool[(dayIndex + slotIdx * 2) % pool.length]
        plan[day][slot] = pick
      }
    })
  })

  return plan
}

/**
 * Regenerates a single day's meals, choosing alternatives not currently active on that day
 * when multiple eligible options exist.
 */
export function regenerateDayPlan(meals, prefs, currentPlan, dayName, countryContext = null) {
  const slots = ['breakfast', 'lunch', 'snack', 'dinner']
  const currentDay = currentPlan?.[dayName] || {}
  const dayIndex = Math.max(0, DAYS_OF_WEEK.indexOf(dayName))
  const nextDay = {}

  slots.forEach((slot, idx) => {
    const pool = getEligibleMealsForSlot(meals, slot, prefs, countryContext)
    if (pool.length === 0) {
      nextDay[slot] = null
      return
    }
    if (pool.length === 1) {
      nextDay[slot] = pool[0]
      return
    }
    const existingId = currentDay[slot]?.id
    const candidates = pool.filter((m) => m.id !== existingId)
    const offset = (dayIndex + idx + 1) % candidates.length
    nextDay[slot] = candidates[offset]
  })

  return nextDay
}

/**
 * Copies a single meal into another day & slot cleanly.
 */
export function copyMealToDay(weeklyPlan, sourceMeal, targetDay, slotId) {
  if (!weeklyPlan || !sourceMeal || !targetDay || !slotId) return weeklyPlan
  return {
    ...weeklyPlan,
    [targetDay]: {
      ...(weeklyPlan[targetDay] || {}),
      [slotId]: sourceMeal,
    },
  }
}

/**
 * Finds Smart Food Swap alternatives for a meal, sorted by nutritional similarity
 * (closest calories & protein) while strictly enforcing dietary & allergy filters.
 */
export function getSmartSwapAlternatives(originalMeal, allMeals, prefs, countryContext = null) {
  if (!originalMeal) return []

  const candidates = allMeals.filter(
    (meal) =>
      meal.id !== originalMeal.id &&
      meal.category === originalMeal.category &&
      isMealSafeForPreferences(meal, prefs),
  )

  return candidates
    .map((candidate) => {
      const softFit = matchesLifestyleFilters(candidate, prefs, { countryContext })
      const calDiff = Math.abs(candidate.calories - originalMeal.calories)
      const protDiff = Math.abs(candidate.protein - originalMeal.protein) * 8
      const score = (softFit ? 0 : 1000) + calDiff + protDiff
      return { meal: candidate, score, matchesAllPreferences: softFit }
    })
    .sort((a, b) => a.score - b.score)
}
