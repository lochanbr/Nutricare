export const GROCERY_CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Grains',
  'Pulses and legumes',
  'Dairy',
  'Eggs and meat',
  'Nuts and seeds',
  'Other essentials',
]

export const PLANNER_STORAGE_KEY = 'nutricare_diet_planner_prefs_v1'

export const DEFAULT_DIET_PREFERENCES = {
  foodPreference: 'vegetarian', // 'vegetarian' | 'eggetarian' | 'non_vegetarian' | 'vegan'
  restrictions: [], // ['lactose-free', 'gluten-free', 'nut-free', 'soy-free', 'peanut-free']
  customAllergies: '',
  lifestyle: 'working', // 'student' | 'working' | 'general'
  mealPreference: 'mixed', // 'south' | 'north' | 'mixed' | 'custom'
  budget: 'moderate', // 'budget' | 'moderate' | 'flexible'
  cookingTime: '30', // '15' | '30' | '45' | 'flexible'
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
  { id: 'snack', label: 'Evening Snacks' },
  { id: 'dinner', label: 'Dinner' },
]

export const FOOD_PREFERENCE_OPTIONS = [
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'eggetarian', label: 'Eggetarian' },
  { id: 'non_vegetarian', label: 'Non-vegetarian' },
  { id: 'vegan', label: 'Vegan' },
]

export const RESTRICTION_OPTIONS = [
  { id: 'lactose-free', label: 'Lactose-free' },
  { id: 'gluten-free', label: 'Gluten-free' },
  { id: 'nut-free', label: 'Tree-nut-free' },
  { id: 'peanut-free', label: 'Peanut-free' },
  { id: 'soy-free', label: 'Soy-free' },
]

export const LIFESTYLE_OPTIONS = [
  { id: 'student', label: 'Student' },
  { id: 'working', label: 'Working professional' },
  { id: 'general', label: 'General lifestyle' },
]

export const REGIONAL_PREFERENCE_OPTIONS = [
  { id: 'south', label: 'South Indian' },
  { id: 'north', label: 'North Indian' },
  { id: 'mixed', label: 'Mixed Indian' },
  { id: 'custom', label: 'Custom' },
]

export const BUDGET_OPTIONS = [
  { id: 'budget', label: 'Budget-friendly' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'flexible', label: 'Flexible' },
]

export const COOKING_TIME_OPTIONS = [
  { id: '15', label: 'Under 15 minutes' },
  { id: '30', label: '15–30 minutes' },
  { id: '45', label: '30–45 minutes' },
  { id: 'flexible', label: 'Flexible' },
]
