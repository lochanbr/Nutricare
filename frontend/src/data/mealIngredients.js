export const GROCERY_CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Grains',
  'Protein Sources',
  'Dairy and Alternatives',
  'Herbs and Spices',
  'Other Ingredients',
]

export const PLANNER_STORAGE_KEY = 'nutricare_diet_planner_prefs_v1'

export const DEFAULT_DIET_PREFERENCES = {
  foodPreference: 'balanced', // Neutral omnivore default until user explicitly chooses
  foodPreferenceSource: 'default', // 'default' | 'user'
  customFoodPreference: '',
  restrictions: [],
  intolerances: [],
  customAllergies: '',
  religiousRestrictions: '',
  lifestyle: 'working',
  mealPreference: 'mixed', // 'local' | 'international' | 'mixed' | 'custom'
  mealPreferenceSource: 'default', // 'default' | 'user'
  customCuisines: [],
  customCuisinesSource: 'default', // 'default' | 'user'
  budget: 'moderate',
  cookingTime: '30',
  mealsPerDay: 4,
  studentMode: false,
  dailyBudgetInr: 160,
}

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

export const MEAL_SLOTS = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'snack', label: 'Afternoon/Evening Snacks' },
  { id: 'dinner', label: 'Dinner' },
]

export const FOOD_PREFERENCE_OPTIONS = [
  { id: 'balanced', label: 'Balanced (No diet restriction)' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'pescatarian', label: 'Pescatarian' },
  { id: 'eggetarian', label: 'Eggetarian' },
  { id: 'non_vegetarian', label: 'Non-vegetarian' },
  { id: 'other', label: 'Other' },
]

export const RESTRICTION_OPTIONS = [
  { id: 'peanut-free', label: 'Peanut allergy' },
  { id: 'nut-free', label: 'Tree-nut allergy' },
  { id: 'soy-free', label: 'Soy allergy' },
  { id: 'sesame-free', label: 'Sesame allergy' },
  { id: 'shellfish-free', label: 'Shellfish / fish allergy' },
  { id: 'lactose-free', label: 'Lactose-free' },
  { id: 'gluten-free', label: 'Gluten-free' },
]

export const INTOLERANCE_OPTIONS = [
  { id: 'lactose-free', label: 'Lactose intolerance' },
  { id: 'gluten-free', label: 'Gluten intolerance / sensitivity' },
  { id: 'legume-light', label: 'Sensitive to heavy legumes' },
]

export const RELIGIOUS_RESTRICTION_OPTIONS = [
  { id: '', label: 'None specified' },
  { id: 'halal', label: 'Halal-friendly (no pork/alcohol)' },
  { id: 'kosher-style', label: 'Kosher-style (no pork/shellfish)' },
  { id: 'jain', label: 'Jain-inspired (no root veg/meat/eggs)' },
  { id: 'no-beef', label: 'No beef' },
  { id: 'no-pork', label: 'No pork' },
]

export const LIFESTYLE_OPTIONS = [
  { id: 'student', label: 'Student' },
  { id: 'working', label: 'Working professional' },
  { id: 'general', label: 'General lifestyle' },
]

export const CUISINE_PREFERENCE_OPTIONS = [
  { id: 'local', label: 'Local cuisine' },
  { id: 'international', label: 'International cuisine' },
  { id: 'mediterranean', label: 'Mediterranean' },
  { id: 'asian', label: 'Asian' },
  { id: 'european', label: 'European' },
  { id: 'american', label: 'American' },
  { id: 'middle_eastern', label: 'Middle Eastern' },
  { id: 'african', label: 'African' },
  { id: 'latin_american', label: 'Latin American' },
  { id: 'custom', label: 'Custom selection' },
]

export const REGIONAL_PREFERENCE_OPTIONS = CUISINE_PREFERENCE_OPTIONS

export const BUDGET_OPTIONS = [
  { id: 'low', label: 'Low budget' },
  { id: 'moderate', label: 'Moderate budget' },
  { id: 'flexible', label: 'Flexible budget' },
]

export const COOKING_TIME_OPTIONS = [
  { id: '15', label: 'Under 15 minutes' },
  { id: '30', label: '15–30 minutes' },
  { id: '45', label: '30–45 minutes' },
  { id: 'flexible', label: 'Flexible' },
]

export const MEALS_PER_DAY_OPTIONS = [
  { id: 4, label: '4 meals / day (includes Snack)' },
  { id: 3, label: '3 meals / day (Breakfast, Lunch, Dinner)' },
]
