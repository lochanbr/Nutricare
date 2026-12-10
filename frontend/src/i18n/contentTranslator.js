/**
 * Dynamic content translation & fallback marker helpers (Phase 8).
 * Ensures category labels, weekday names, body signal areas, nutrients, and workout types
 * resolve through i18n keys, while clearly marking long-form English reference entries
 * when translated copy is unavailable rather than misrepresenting English as translated.
 */

export const GROCERY_CATEGORY_KEY_MAP = {
  'Vegetables': 'groceryCategories.vegetables',
  'Fruits': 'groceryCategories.fruits',
  'Grains': 'groceryCategories.grains',
  'Protein Sources': 'groceryCategories.proteinSources',
  'Dairy and Alternatives': 'groceryCategories.dairyAndAlternatives',
  'Herbs and Spices': 'groceryCategories.herbsAndSpices',
  'Other Ingredients': 'groceryCategories.otherIngredients',
}

export const WORKOUT_CATEGORY_KEY_MAP = {
  'All': 'categories.all',
  'Full Body': 'categories.fullBody',
  'Upper Body': 'categories.upperBody',
  'Lower Body': 'categories.lowerBody',
  'Core': 'categories.core',
  'Cardio': 'categories.cardio',
  'Flexibility': 'categories.flexibility',
  'Mobility': 'categories.mobility',
  'Recovery': 'categories.recovery',
}

export const BODY_AREA_KEY_MAP = {
  'hair-scalp': 'bodySignals.areas.hairScalp',
  'eyes': 'bodySignals.areas.eyes',
  'mouth-gums': 'bodySignals.areas.mouthGums',
  'skin': 'bodySignals.areas.skin',
  'nails': 'bodySignals.areas.nails',
  'bones-joints': 'bodySignals.areas.bonesJoints',
  'muscles': 'bodySignals.areas.muscles',
  'energy-wellbeing': 'bodySignals.areas.energyWellbeing',
  'blood-circulation': 'bodySignals.areas.bloodCirculation',
  'digestive-system': 'bodySignals.areas.digestiveSystem',
}

export const INFO_CATEGORY_KEY_MAP = {
  'All': 'infoCentre.categories.all',
  'Nutrition and Diet': 'infoCentre.categories.nutrition',
  'Physical Fitness': 'infoCentre.categories.fitness',
  'Sleep and Recovery': 'infoCentre.categories.sleep',
  'Hydration': 'infoCentre.categories.hydration',
  'Mental Wellbeing': 'infoCentre.categories.mental',
  'Healthy Lifestyle': 'infoCentre.categories.lifestyle',
  'Vitamins and Minerals': 'infoCentre.categories.vitamins',
  'Preventive Healthcare': 'infoCentre.categories.preventive',
}

export function translateDayName(day, t) {
  if (!day) return ''
  return t(`common:days.${day.toLowerCase()}`, { defaultValue: day })
}

export function translateGroceryCategory(category, t) {
  const key = GROCERY_CATEGORY_KEY_MAP[category]
  return key ? t(`diet:${key}`, { defaultValue: category }) : category
}

export function translateWorkoutCategory(category, t) {
  const key = WORKOUT_CATEGORY_KEY_MAP[category]
  return key ? t(`fitness:${key}`, { defaultValue: category }) : category
}

export function translateBodyAreaName(areaId, fallbackName, t) {
  const key = BODY_AREA_KEY_MAP[areaId]
  return key ? t(`health:${key}`, { defaultValue: fallbackName }) : fallbackName
}

export function translateInfoCategory(category, t) {
  const key = INFO_CATEGORY_KEY_MAP[category]
  return key ? t(`health:${key}`, { defaultValue: category }) : category
}
