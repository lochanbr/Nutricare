export const ENERGY_STORAGE_KEY = 'nutricare_energy_prefs_v1'

export const SAMPLE_ENERGY_INPUTS = {
  age: '28',
  formulaRef: 'average',
  heightUnit: 'cm',
  heightCm: '170',
  heightFeet: '5',
  heightInches: '7',
  weightUnit: 'kg',
  weightKg: '65',
  weightLbs: '143',
  activityLevel: 'moderately_active',
  goal: 'maintain',
}

export const EMPTY_ENERGY_INPUTS = {
  age: '',
  formulaRef: 'average',
  heightUnit: 'cm',
  heightCm: '',
  heightFeet: '',
  heightInches: '',
  weightUnit: 'kg',
  weightKg: '',
  weightLbs: '',
  activityLevel: 'moderately_active',
  goal: 'maintain',
}

export const FORMULA_REFERENCE_OPTIONS = [
  {
    id: 'female',
    label: 'Female formula',
    shortNote: 'Mifflin-St Jeor (-161 constant)',
  },
  {
    id: 'male',
    label: 'Male formula',
    shortNote: 'Mifflin-St Jeor (+5 constant)',
  },
  {
    id: 'average',
    label: 'Average of both',
    shortNote: 'Arithmetic mean of both formulas',
  },
]

export const ACTIVITY_LEVEL_OPTIONS = [
  {
    id: 'sedentary',
    label: 'Sedentary',
    multiplier: '1.2×',
    description: 'Little or no exercise; mostly desk-based daily routine.',
  },
  {
    id: 'lightly_active',
    label: 'Lightly Active',
    multiplier: '1.375×',
    description: 'Light exercise or walking 1–3 days per week.',
  },
  {
    id: 'moderately_active',
    label: 'Moderately Active',
    multiplier: '1.55×',
    description: 'Moderate exercise 3–5 days per week.',
  },
  {
    id: 'very_active',
    label: 'Very Active',
    multiplier: '1.725×',
    description: 'Hard exercise or sports 6–7 days per week.',
  },
  {
    id: 'extra_active',
    label: 'Extra Active',
    multiplier: '1.9×',
    description: 'Very intense physical activity or demanding physical work.',
  },
]

export const ENERGY_GOAL_OPTIONS = [
  {
    id: 'lose',
    label: 'Lose Weight',
    badge: '−300 to −500 kcal',
    description:
      'Conservative daily deficit estimate to support gradual fat loss while preserving energy.',
  },
  {
    id: 'maintain',
    label: 'Maintain Weight',
    badge: '≈ TDEE',
    description:
      'Estimated maintenance energy to sustain your current weight and everyday routines.',
  },
  {
    id: 'gain',
    label: 'Gain Weight',
    badge: '+200 to +300 kcal',
    description:
      'Conservative daily surplus estimate to support steady weight or strength building.',
  },
]

export const MACRO_METADATA = {
  protein: {
    name: 'Protein',
    color: '#B7F34A',
    trackBg: 'rgba(183, 243, 74, 0.16)',
    role: 'Supports muscle repair, immune resilience, and lasting meal satiety.',
  },
  carbohydrates: {
    name: 'Carbohydrates',
    color: '#E9A93B',
    trackBg: 'rgba(233, 169, 59, 0.16)',
    role: 'Primary everyday fuel for brain function, focus, and physical movement.',
  },
  fats: {
    name: 'Fats',
    color: '#56B881',
    trackBg: 'rgba(86, 184, 129, 0.16)',
    role: 'Essential for hormone balance, cell membranes, and absorbing fat-soluble vitamins.',
  },
}

export function mapHeroGoalToEnergyGoal(heroGoalId) {
  if (heroGoalId === 'lose-weight') return 'lose'
  if (heroGoalId === 'gain-weight') return 'gain'
  if (heroGoalId === 'eat-healthier' || heroGoalId === 'build-strength') {
    return 'maintain'
  }
  return null
}
