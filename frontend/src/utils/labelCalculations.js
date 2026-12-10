import { NUTRIENT_FIELDS } from './labelValidation.js'

function roundNutrient(key, value) {
  if (value === null || !Number.isFinite(value)) return null
  if (value === 0) return 0
  if (key === 'energy' || key === 'sodium') {
    return Math.round(value)
  }
  return Math.round(value * 10) / 10
}

/**
 * Computes both per-serving and per-100g/ml nutrient objects without fabricating missing values.
 */
export function normalizeLabelNutrition(label) {
  if (!label || !label.servingSize || label.servingSize <= 0) {
    return null
  }

  const perServing = {}
  const per100 = {}
  const ratioTo100 = 100 / label.servingSize
  const ratioToServing = label.servingSize / 100

  for (const field of NUTRIENT_FIELDS) {
    const raw = label.nutrients?.[field.key]
    if (raw === null || raw === undefined || !Number.isFinite(raw)) {
      perServing[field.key] = null
      per100[field.key] = null
      continue
    }

    if (label.basis === 'per_100') {
      per100[field.key] = roundNutrient(field.key, raw)
      perServing[field.key] = roundNutrient(field.key, raw * ratioToServing)
    } else {
      perServing[field.key] = roundNutrient(field.key, raw)
      per100[field.key] = roundNutrient(field.key, raw * ratioTo100)
    }
  }

  return {
    perServing,
    per100,
    missingKeys: NUTRIENT_FIELDS.filter((f) => perServing[f.key] === null).map(
      (f) => f.label,
    ),
  }
}

/**
 * Scales per-serving nutrients by a selected serving multiplier (e.g. 0.5, 1, 2).
 */
export function scaleNutrientsForServings(perServing, multiplier = 1) {
  if (!perServing) return null
  const safeMult = Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1
  const scaled = {}

  for (const field of NUTRIENT_FIELDS) {
    const val = perServing[field.key]
    scaled[field.key] =
      val === null || val === undefined ? null : roundNutrient(field.key, val * safeMult)
  }

  return scaled
}

/**
 * Computes transparent macronutrient energy shares (4 kcal/g protein/carbs, 9 kcal/g fat)
 * strictly from non-null values. Does not invent an overall health score.
 */
export function computeLabelEnergyShares(nutrients) {
  if (!nutrients) return null
  const pKcal = nutrients.protein !== null ? nutrients.protein * 4 : 0
  const cKcal = nutrients.carbohydrates !== null ? nutrients.carbohydrates * 4 : 0
  const fKcal = nutrients.totalFat !== null ? nutrients.totalFat * 9 : 0
  const total = pKcal + cKcal + fKcal

  if (total <= 0) return null

  const proteinPct = Math.round((pKcal / total) * 100)
  const carbsPct = Math.round((cKcal / total) * 100)
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct)

  return {
    proteinPct,
    carbsPct,
    fatPct,
    estimatedMacroKcal: Math.round(total),
  }
}

/**
 * Generates neutral, descriptive observations ("Things worth noticing")
 * using documented general reference benchmarks (WHO / FSSAI label guidance).
 */
export function buildNutritionalInsights(perServing, per100, servingUnit = 'g') {
  if (!perServing || !per100) return []
  const insights = []

  // Total Sugar awareness
  if (perServing.totalSugars !== null) {
    const highPer100 = per100.totalSugars !== null && per100.totalSugars >= 15
    insights.push({
      id: 'total-sugar',
      title: 'Sugar awareness',
      tone: highPer100 ? 'attention' : 'neutral',
      statement: `This serving contains ${perServing.totalSugars} g of total sugar (${per100.totalSugars} g per 100 ${servingUnit}).`,
      context:
        'Total sugars combine naturally occurring sugars (from milk, fruit, or grains) and added sugars. Many public label guides note ≥15 g/100 g as relatively concentrated.',
    })
  }

  // Added Sugar awareness
  if (perServing.addedSugars !== null) {
    insights.push({
      id: 'added-sugar',
      title: 'Added sugar information',
      tone: perServing.addedSugars > 0 ? 'attention' : 'positive',
      statement:
        perServing.addedSugars === 0
          ? 'This product lists 0 g of added sugars per serving.'
          : `This serving includes ${perServing.addedSugars} g of added sugar (${per100.addedSugars} g per 100 ${servingUnit}).`,
      context:
        'WHO guidance generally suggests keeping free sugars below 10% of daily energy (and ideally around 25 g/day for a 2,000 kcal reference diet).',
    })
  }

  // Sodium awareness
  if (perServing.sodium !== null) {
    const highSodiumPer100 = per100.sodium !== null && per100.sodium >= 400
    insights.push({
      id: 'sodium',
      title: 'Sodium awareness',
      tone: highSodiumPer100 ? 'attention' : 'neutral',
      statement: `This product provides ${perServing.sodium} mg of sodium per serving (${per100.sodium} mg per 100 ${servingUnit}).`,
      context:
        'WHO recommends staying under 2,000 mg of sodium per day for most adults; packaged snacks with ≥400 mg per 100 g are considered sodium-dense.',
    })
  }

  // Saturated & Trans fat awareness
  if (perServing.saturatedFat !== null) {
    const highSatFat = per100.saturatedFat !== null && per100.saturatedFat >= 5
    insights.push({
      id: 'saturated-fat',
      title: 'Saturated fat note',
      tone: highSatFat ? 'attention' : 'neutral',
      statement: `This serving provides ${perServing.saturatedFat} g of saturated fat (${per100.saturatedFat} g per 100 ${servingUnit}).`,
      context:
        'General nutrition guidelines suggest keeping saturated fat below 10% of daily calories, favouring unsaturated fats from nuts, seeds, and cold-pressed oils.',
    })
  }

  if (perServing.transFat !== null && perServing.transFat > 0) {
    insights.push({
      id: 'trans-fat',
      title: 'Trans fat awareness',
      tone: 'attention',
      statement: `This serving lists ${perServing.transFat} g of trans fat.`,
      context:
        'Public health agencies recommend minimizing industrial trans fats in everyday foods.',
    })
  }

  // Protein contribution
  if (perServing.protein !== null) {
    insights.push({
      id: 'protein',
      title: 'Protein contribution',
      tone: perServing.protein >= 6 ? 'positive' : 'neutral',
      statement: `This serving provides ${perServing.protein} g of protein (${per100.protein} g per 100 ${servingUnit}).`,
      context:
        'Protein contributes to muscle repair and meal satiety alongside overall daily meals.',
    })
  }

  // Dietary fibre contribution
  if (perServing.dietaryFibre !== null) {
    insights.push({
      id: 'fibre',
      title: 'Dietary fibre contribution',
      tone: perServing.dietaryFibre >= 3 ? 'positive' : 'neutral',
      statement: `This serving offers ${perServing.dietaryFibre} g of dietary fibre (${per100.dietaryFibre} g per 100 ${servingUnit}).`,
      context:
        'Foods providing ≥3 g fibre per serving (or ≥6 g per 100 g) are commonly described as a meaningful source of fibre for digestive health.',
    })
  }

  return insights
}

export const COMPARISON_ROWS = [
  { key: 'energy', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbohydrates', label: 'Carbohydrates', unit: 'g' },
  { key: 'totalSugars', label: 'Total sugar', unit: 'g' },
  { key: 'addedSugars', label: 'Added sugar', unit: 'g' },
  { key: 'totalFat', label: 'Total fat', unit: 'g' },
  { key: 'saturatedFat', label: 'Saturated fat', unit: 'g' },
  { key: 'sodium', label: 'Sodium', unit: 'mg' },
]

/**
 * Compares two normalized products cleanly, preventing unit mismatches (g vs ml).
 */
export function compareNormalizedLabels(labelA, normA, labelB, normB) {
  if (!labelA || !normA || !labelB || !normB) {
    return { ready: false, compatibleUnits: false, rows: [] }
  }

  const compatibleUnits = labelA.servingUnit === labelB.servingUnit
  const rows = COMPARISON_ROWS.map((row) => ({
    ...row,
    aPerServing: normA.perServing[row.key],
    bPerServing: normB.perServing[row.key],
    aPer100: compatibleUnits ? normA.per100[row.key] : null,
    bPer100: compatibleUnits ? normB.per100[row.key] : null,
  }))

  return {
    ready: true,
    compatibleUnits,
    unitLabel: compatibleUnits ? labelA.servingUnit : null,
    rows,
  }
}
