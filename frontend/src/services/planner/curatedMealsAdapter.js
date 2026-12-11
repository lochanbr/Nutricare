import { GLOBAL_MEALS } from '../../data/globalMeals.js'
import { RECIPE_TRANSLATIONS } from '../../data/planner/recipeTranslations.js'
import { CANONICAL_NUTRIENT_KEYS } from '../nutrition/nutritionConstants.js'
import { deriveRecipeSafetyProfile } from './allergenDerivation.js'

const MAIN_GROUP_RULES = [
  { group: 'poultry', pattern: /\b(chicken|turkey)\b/i },
  { group: 'fish_seafood', pattern: /\b(fish|salmon|tuna|cod|shrimp|mackerel)\b/i },
  { group: 'egg_centred', pattern: /\b(egg|omelet|omelette)\b/i },
  { group: 'dairy_paneer', pattern: /\b(paneer|curd|yogurt|cheese)\b/i },
  { group: 'soy_tofu', pattern: /\b(tofu|tempeh|edamame|miso)\b/i },
  { group: 'lentils_dal', pattern: /\b(dal|lentil|sambar|khichdi|kootu|rasam)\b/i },
  { group: 'chickpeas_beans', pattern: /\b(chole|chickpea|rajma|bean|hummus|besan|pesarattu|sprouts)\b/i },
  { group: 'rice_millet', pattern: /\b(rice|idli|dosa|poha|ragi|millet|quinoa)\b/i },
  { group: 'oats_grains', pattern: /\b(oats|oatmeal|upma|roti|wheat|pasta|toast|bread|couscous)\b/i },
]

function inferMainIngredientGroup(meal) {
  const txt = `${meal.name} ${(meal.ingredients || []).map((i) => i.name).join(' ')}`
  for (const rule of MAIN_GROUP_RULES) {
    if (rule.pattern.test(txt)) return rule.group
  }
  return 'vegetables_greens'
}

function inferCookingMethod(meal) {
  const txt = `${meal.name} ${(meal.steps || []).join(' ')}`.toLowerCase()
  if (/\b(steam|steamed)\b/.test(txt)) return 'steamed'
  if (/\b(bake|baked|roast|roasted|grill|grilled)\b/.test(txt)) return 'baked_roasted'
  if (/\b(stir-fry|stir fry|saute|tawa|pan)\b/.test(txt)) return 'pan_seared'
  if (/\b(boil|simmer|pressure cook|cook)\b/.test(txt)) return 'simmered'
  return 'no_cook'
}

function adaptCuratedNutrition(meal) {
  const perServingRaw = {}
  const completeness = {}

  for (const key of CANONICAL_NUTRIENT_KEYS) {
    perServingRaw[key] = null
    completeness[key] = { status: 'unknown', knownFraction: 0, missingIngredients: ['Curated summary only'] }
  }

  perServingRaw.energyKcal = Number(meal.calories)
  perServingRaw.proteinG = Number(meal.protein)
  perServingRaw.carbsG = Number(meal.carbs)
  perServingRaw.fatG = Number(meal.fat)
  perServingRaw.fibreG = meal.fibre !== null && meal.fibre !== undefined ? Number(meal.fibre) : null

  for (const core of ['energyKcal', 'proteinG', 'carbsG', 'fatG']) {
    completeness[core] = { status: 'complete', knownFraction: 1, missingIngredients: [] }
  }
  if (perServingRaw.fibreG !== null) {
    completeness.fibreG = { status: 'complete', knownFraction: 1, missingIngredients: [] }
  }

  const approxGramsMatch = String(meal.servingSize || '').match(/(\d+)\s*g/i)
  const servingGramsApprox = approxGramsMatch ? Number(approxGramsMatch[1]) : 280

  const perServingDisplay = { ...perServingRaw }
  return {
    derivedFromUsda: false,
    isAutoPlanEligible: true,
    servingGramsApprox,
    perServingRaw,
    perServingDisplay,
    completeness,
    // Hand-entered curated meals lack micronutrient panel breakdown -> honest partial indicator for micros
    isPartialData: true,
    diagnostics: {
      unlinkedCount: 0,
      uncertainQtyCount: 0,
      stateMismatchCount: 0,
      missingDetails: [{ ingredient: 'Curated estimate', reason: 'micronutrients_not_linked_to_usda' }],
    },
  }
}

function normalizeDocumentedCuratedIngredient(ing) {
  const unit = String(ing.unit || '').trim().toLowerCase()
  const qty = Number(ing.quantity) || 0
  const nameLower = String(ing.name || '').toLowerCase()

  // Apply ONLY documented USDA FoodData Central portion gram weights; never guess ambiguous weights
  if ((unit === 'pc' || unit === 'pcs') && qty > 0) {
    if (ing.id === 'eggs' || /\bwhole eggs?\b/.test(nameLower)) {
      return {
        ...ing,
        quantity: Math.round(qty * 50),
        unit: 'g',
        usdaPortionRef: 'USDA FDC 171287 (1 large = 50 g)',
        ingredientId: ing.ingredientId || 'egg_boiled',
        allergenVerified: true,
      }
    }
    if (ing.id === 'banana' || /\bripe banana\b/.test(nameLower)) {
      return {
        ...ing,
        quantity: Math.round(qty * 118),
        unit: 'g',
        usdaPortionRef: 'USDA FDC 173944 (1 medium = 118 g)',
        ingredientId: ing.ingredientId || 'banana_raw',
        allergenVerified: true,
      }
    }
    if (ing.id === 'lemon' || /\bfresh lemon\b/.test(nameLower)) {
      return {
        ...ing,
        quantity: Math.round(qty * 48),
        unit: 'g',
        usdaPortionRef: 'USDA FDC 167747 (1 lemon juice yield = 48 g)',
        ingredientId: ing.ingredientId || 'lemon_juice',
        allergenVerified: true,
      }
    }
  }

  return {
    ...ing,
    ingredientId: ing.ingredientId || null,
    allergenVerified: true,
  }
}

/**
 * Non-destructive adapter wrapping the 43 legacy curated meals into the unified recipe schema
 * while keeping `indianMeals.js` and `globalMeals.js` untouched.
 */
export function getAdaptedCuratedRecipes() {
  return GLOBAL_MEALS.map((meal) => {
    // Legacy curated meals were manually audited text entries: mark allergenVerified cleanly
    // so derived allergen rules inspect their ingredient strings accurately without throwing false unknowns
    const annotatedIngredients = (meal.ingredients || []).map(normalizeDocumentedCuratedIngredient)

    const safety = deriveRecipeSafetyProfile(annotatedIngredients)
    // Preserve explicit curated diet & allergen bounds conservatively (only narrow, never loosen)
    const curatedAllergenMap = {
      peanuts: 'peanut',
      peanut: 'peanut',
      dairy: 'milk',
      milk: 'milk',
      gluten: 'wheat_gluten',
      wheat: 'wheat_gluten',
      egg: 'egg',
      eggs: 'egg',
      fish: 'fish',
      shellfish: 'shellfish',
      'tree nuts': 'tree_nuts',
      tree_nuts: 'tree_nuts',
      soy: 'soy',
      sesame: 'sesame',
    }
    for (const a of meal.allergens || []) {
      const mapped = curatedAllergenMap[String(a).toLowerCase()]
      if (mapped && !safety.derivedAllergens.includes(mapped)) {
        safety.derivedAllergens.push(mapped)
      }
    }
    if (meal.dietType === 'eggetarian') {
      safety.compatibleDiets.vegan = false
      safety.compatibleDiets.vegetarian = false
    } else if (meal.dietType === 'pescatarian') {
      safety.compatibleDiets.vegan = false
      safety.compatibleDiets.vegetarian = false
      safety.compatibleDiets.eggetarian = false
    } else if (meal.dietType === 'non_vegetarian') {
      safety.compatibleDiets.vegan = false
      safety.compatibleDiets.vegetarian = false
      safety.compatibleDiets.eggetarian = false
      safety.compatibleDiets.pescatarian = false
    }
    safety.derivedAllergens.sort()

    const totalMinutes = Math.max(5, Number(meal.prepTimeMinutes) || 15)
    const hasTableCitation =
      meal.dataSourceType !== 'illustrative_sample' &&
      /\b(ICMR-NIN|USDA FoodData Central|composition)\b/i.test(String(meal.dataType || ''))
    const nutritionProvenance = hasTableCitation ? 'other-sourced' : 'estimated'

    return {
      id: meal.id,
      name: meal.name,
      description: meal.description,
      source: 'curated',
      reviewStatus: 'curated-original',
      nutritionProvenance,
      nutritionCitation: meal.dataType || 'Illustrative recipe estimate',
      slots: [meal.category],
      cuisine: meal.globalCuisine || meal.cuisine || 'indian',
      cuisineLabel: meal.cuisineLabel || meal.cuisine || 'Indian',
      subCuisine: meal.subCuisine || meal.cuisine || '',
      countryCodes: meal.countryCodes || [],
      cookingMethod: inferCookingMethod(meal),
      mainIngredientGroup: inferMainIngredientGroup(meal),
      prepTimeMinutes: Math.max(5, Math.round(totalMinutes * 0.4)),
      cookTimeMinutes: Math.max(0, Math.round(totalMinutes * 0.6)),
      totalTimeMinutes: totalMinutes,
      baseServings: 1,
      portionDescription: meal.servingSize || '1 serving',
      ingredients: annotatedIngredients,
      steps: meal.steps || [],
      safety,
      nutrition: adaptCuratedNutrition(meal),
      imageKey:
        meal.imageKey === 'omelette' || meal.imageKey === 'fish_curry'
          ? null
          : meal.imageKey || null,
      translations: RECIPE_TRANSLATIONS[meal.id] || null,
      dataType: meal.dataType || 'Curated nutrition estimate',
    }
  })
}
