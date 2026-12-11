import { getCanonicalIngredient } from '../../data/planner/ingredientCatalog.js'

const TEXT_ALLERGEN_HINTS = [
  { key: 'milk', pattern: /\b(milk|curd|yogurt|paneer|cheese|butter|ghee|cream|whey|casein|ricotta|feta)\b/i },
  { key: 'egg', pattern: /\b(eggs?|omelets?|omelettes?|frittatas?)\b/i },
  { key: 'fish', pattern: /\b(fish|salmon|tuna|cod|mackerel|sardines?|anchov(?:y|ies)|rohu|hilsa)\b/i },
  { key: 'shellfish', pattern: /\b(shrimps?|prawns?|crabs?|lobsters?|clams?|mussels?)\b/i },
  { key: 'tree_nuts', pattern: /\b(almonds?|walnuts?|cashews?|pistachios?|pecans?|hazelnuts?|macadamia|brazil nuts?|nuts?)\b/i },
  { key: 'peanut', pattern: /\b(peanuts?|groundnuts?)\b/i },
  { key: 'wheat_gluten', pattern: /\b(wheat|atta|rotis?|chapatis?|pasta|spaghetti|bread|bulgur|couscous|barley|oats?|rava|semolina|seitan|shoyu)\b/i },
  { key: 'soy', pattern: /\b(soy|soya|tofu|tempeh|edamame|miso|soymilk)\b/i },
  { key: 'sesame', pattern: /\b(sesame|tahini|til)\b/i },
  { key: 'mustard', pattern: /\b(mustard)\b/i },
]

const TEXT_DIET_EXCLUSIONS = [
  { flag: 'dairy', pattern: /\b(milk|curd|yogurt|paneer|cheese|butter|ghee|cream|ricotta|feta)\b/i },
  { flag: 'egg', pattern: /\b(eggs?|omelets?|omelettes?|frittatas?)\b/i },
  { flag: 'fish', pattern: /\b(fish|salmon|tuna|cod|mackerel|sardines?|anchov(?:y|ies)|rohu|hilsa)\b/i },
  { flag: 'shellfish', pattern: /\b(shrimps?|prawns?|crabs?|lobsters?|clams?|mussels?)\b/i },
  { flag: 'poultry', pattern: /\b(chicken|turkey|duck|poultry)\b/i },
  { flag: 'animal_meat', pattern: /\b(beef|pork|lamb|mutton|chicken|turkey|bacon|ham|steak)\b/i },
  { flag: 'pork', pattern: /\b(pork|bacon|ham)\b/i },
  { flag: 'beef', pattern: /\b(beef|steak)\b/i },
  { flag: 'honey', pattern: /\b(honey)\b/i },
  { flag: 'root_veg', pattern: /\b(onions?|garlic|potato(?:es)?|sweet potato(?:es)?|carrots?|ginger|beets?)\b/i },
  { flag: 'legumes', pattern: /\b(lentils?|dal|chickpeas?|chole|rajma|kidney beans?|black beans?|mung|moong|beans?|peas?|toor|urad|chana|soybeans?|edamame|hummus|peanuts?|groundnuts?)\b/i },
]

const RESTRICTION_TO_ALLERGEN = Object.freeze({
  'lactose-free': 'milk',
  'dairy-free': 'milk',
  milk: 'milk',
  'egg-free': 'egg',
  egg: 'egg',
  'gluten-free': 'wheat_gluten',
  wheat_gluten: 'wheat_gluten',
  'nut-free': 'tree_nuts',
  tree_nuts: 'tree_nuts',
  'peanut-free': 'peanut',
  peanut: 'peanut',
  'soy-free': 'soy',
  soy: 'soy',
  'sesame-free': 'sesame',
  sesame: 'sesame',
  'shellfish-free': 'shellfish',
  shellfish: 'shellfish',
  'fish-free': 'fish',
  fish: 'fish',
  'mustard-free': 'mustard',
  mustard: 'mustard',
})

/**
 * Derive authoritative allergen flags, unknown-ingredient status, and diet compatibility
 * strictly from a recipe's ingredients list.
 */
export function deriveRecipeSafetyProfile(ingredients = []) {
  const derivedAllergens = new Set()
  const dietExclusions = new Set()
  const unknownIngredients = []

  for (const ing of Array.isArray(ingredients) ? ingredients : []) {
    if (!ing) continue
    const catalogEntry = ing.ingredientId ? getCanonicalIngredient(ing.ingredientId) : null

    if (catalogEntry) {
      for (const a of catalogEntry.allergenFlags || []) derivedAllergens.add(a)
      for (const d of catalogEntry.dietExclusions || []) dietExclusions.add(d)
      if (catalogEntry.allergenStatus !== 'verified') {
        unknownIngredients.push(ing.name || ing.ingredientId)
      }
      continue
    }

    // Legacy / unlinked ingredient fallback: scan conservatively and mark allergenStatus unknown
    const rawName = String(ing.name || ing.id || '').toLowerCase()
    const isPlantMilk = /\b(oat milk|soy milk|almond milk|coconut milk|plant milk)\b/.test(rawName)
    const isPeanutButter = /\b(peanut butter)\b/.test(rawName)

    for (const rule of TEXT_ALLERGEN_HINTS) {
      if (rule.key === 'milk' && isPlantMilk) continue
      if (rule.pattern.test(rawName)) {
        derivedAllergens.add(rule.key)
      }
    }
    for (const rule of TEXT_DIET_EXCLUSIONS) {
      if (rule.flag === 'dairy' && (isPlantMilk || isPeanutButter)) continue
      if (rule.pattern.test(rawName)) {
        dietExclusions.add(rule.flag)
      }
    }

    // Only treat explicitly pre-verified legacy staples as known; otherwise flag UNKNOWN
    if (!ing.allergenVerified) {
      unknownIngredients.push(ing.name || ing.id || 'unlinked ingredient')
    }
  }

  const hasMeat = dietExclusions.has('animal_meat') || dietExclusions.has('poultry')
  const hasFishOrShellfish = dietExclusions.has('fish') || dietExclusions.has('shellfish')
  const hasEgg = dietExclusions.has('egg')
  const hasDairyOrHoney = dietExclusions.has('dairy') || dietExclusions.has('honey')

  const compatibleDiets = {
    vegan: !hasMeat && !hasFishOrShellfish && !hasEgg && !hasDairyOrHoney,
    vegetarian: !hasMeat && !hasFishOrShellfish && !hasEgg,
    eggetarian: !hasMeat && !hasFishOrShellfish,
    pescatarian: !hasMeat,
    non_vegetarian: true,
    balanced: true,
    other: true,
  }

  // Primary strictest classification
  let primaryDietType = 'non_vegetarian'
  if (compatibleDiets.vegan) primaryDietType = 'vegan'
  else if (compatibleDiets.vegetarian) primaryDietType = 'vegetarian'
  else if (compatibleDiets.eggetarian) primaryDietType = 'eggetarian'
  else if (compatibleDiets.pescatarian) primaryDietType = 'pescatarian'

  const religiousFlags = {
    halalFriendly: !dietExclusions.has('pork') && !dietExclusions.has('alcohol'),
    kosherStyleFriendly: !dietExclusions.has('pork') && !dietExclusions.has('shellfish'),
    jainFriendly: compatibleDiets.vegetarian && !dietExclusions.has('root_veg'),
    noBeef: !dietExclusions.has('beef'),
    noPork: !dietExclusions.has('pork'),
  }

  return {
    derivedAllergens: Array.from(derivedAllergens).sort(),
    dietExclusions: Array.from(dietExclusions).sort(),
    compatibleDiets,
    primaryDietType,
    religiousFlags,
    hasUnknownAllergen: unknownIngredients.length > 0,
    unknownIngredients,
  }
}

/**
 * Resolve normalized declared allergens from user's restrictions + intolerances + custom keywords.
 */
export function normalizeDeclaredAllergens(constraints = {}) {
  const declared = new Set()
  const list = [
    ...(constraints.restrictions || []),
    ...(constraints.intolerances || []),
    ...(constraints.allergens || []),
  ]

  for (const item of list) {
    const mapped = RESTRICTION_TO_ALLERGEN[String(item || '').toLowerCase()]
    if (mapped) declared.add(mapped)
  }

  // Also map user custom allergy free-text words onto known allergen classes where possible
  const customTerms = String(constraints.customAllergies || '')
    .split(/[,;\n]/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length >= 2)

  for (const term of customTerms) {
    for (const rule of TEXT_ALLERGEN_HINTS) {
      if (rule.pattern.test(term)) declared.add(rule.key)
    }
  }

  return {
    allergens: Array.from(declared),
    customTerms,
    avoidIngredients: (constraints.dislikedIngredients || [])
      .map((s) => String(s).trim().toLowerCase())
      .filter(Boolean),
    legumeSensitive: list.includes('legume-light'),
    religiousRestriction: constraints.religiousRestrictions || '',
  }
}

/**
 * Evaluate strict hard eligibility for a unified recipe against user constraints.
 * NEVER relaxes diet, allergens, UNKNOWN allergen safety, disliked ingredients, or hard prep time.
 */
export function evaluateRecipeHardEligibility(recipe, constraints = {}) {
  if (!recipe || !recipe.safety) {
    return { eligible: false, reasons: ['missing_safety_profile'] }
  }

  const reasons = []
  const { safety } = recipe

  // 1. Diet type compatibility (neutral balanced fallback when omitted; never overrides allergies/religious rules)
  const dietPref = constraints.foodPreference || 'balanced'
  if (dietPref !== 'other' && dietPref !== 'balanced' && !safety.compatibleDiets?.[dietPref]) {
    reasons.push(`incompatible_diet:${dietPref}`)
  }

  // 2. Allergens & conservative UNKNOWN-allergen rule
  const parsed = normalizeDeclaredAllergens(constraints)
  const hasAnyDeclaredAllergy =
    parsed.allergens.length > 0 || parsed.customTerms.length > 0

  if (
    hasAnyDeclaredAllergy &&
    safety.hasUnknownAllergen &&
    !constraints.allowUnknownAllergens
  ) {
    reasons.push('unknown_allergen_excluded')
  }

  for (const allergen of parsed.allergens) {
    if (safety.derivedAllergens.includes(allergen)) {
      reasons.push(`allergen:${allergen}`)
    }
    // Special conservative rule for legacy UI label 'shellfish-free' which in NutriCare originally blocked fish+shellfish
    if (
      allergen === 'shellfish' &&
      (constraints.restrictions || []).includes('shellfish-free') &&
      safety.derivedAllergens.includes('fish')
    ) {
      reasons.push('allergen:fish_or_shellfish')
    }
  }

  if (parsed.legumeSensitive && safety.dietExclusions.includes('legumes')) {
    reasons.push('intolerance:legumes')
  }

  // 3. Religious / personal restrictions
  const rel = parsed.religiousRestriction
  if (rel === 'halal' && !safety.religiousFlags.halalFriendly) reasons.push('religious:halal')
  if (rel === 'kosher-style' && !safety.religiousFlags.kosherStyleFriendly) reasons.push('religious:kosher')
  if (rel === 'jain' && !safety.religiousFlags.jainFriendly) reasons.push('religious:jain')
  if (rel === 'no-beef' && !safety.religiousFlags.noBeef) reasons.push('religious:no-beef')
  if (rel === 'no-pork' && !safety.religiousFlags.noPork) reasons.push('religious:no-pork')

  // 4. Custom allergies & disliked ingredients matched against recipe name + canonical ingredients + raw names
  const searchable = [
    recipe.name,
    ...(recipe.ingredients || []).map((i) => `${i.ingredientId || ''} ${i.name || ''}`),
  ]
    .join(' ')
    .toLowerCase()

  for (const term of parsed.customTerms) {
    if (searchable.includes(term)) reasons.push(`custom_allergy:${term}`)
  }
  for (const avoid of parsed.avoidIngredients) {
    if (searchable.includes(avoid)) reasons.push(`disliked_ingredient:${avoid}`)
  }

  // 5. Hard max prep time (when strictly specified by planner settings)
  const hardMaxPrep = Number(constraints.hardMaxPrepMinutes)
  if (Number.isFinite(hardMaxPrep) && hardMaxPrep > 0 && recipe.totalTimeMinutes > hardMaxPrep) {
    reasons.push(`prep_time_exceeds:${hardMaxPrep}`)
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  }
}
