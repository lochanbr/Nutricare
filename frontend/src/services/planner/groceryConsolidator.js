import { DAYS_OF_WEEK, GROCERY_CATEGORIES } from '../../data/mealIngredients.js'
import { getCanonicalIngredient } from '../../data/planner/ingredientCatalog.js'

const WEIGHT_TO_G = { g: 1, gram: 1, grams: 1, kg: 1000 }
const VOL_TO_ML = { ml: 1, l: 1000, litre: 1000, liter: 1000 }

function normalizeGroceryUnitAndQty(quantity, rawUnit) {
  const qty = Number(quantity) || 0
  const u = String(rawUnit || '').trim().toLowerCase()
  if (WEIGHT_TO_G[u]) {
    return {
      unitGroup: 'mass_g',
      baseUnit: 'g',
      baseQty: qty * WEIGHT_TO_G[u],
    }
  }
  if (VOL_TO_ML[u]) {
    return {
      unitGroup: 'vol_ml',
      baseUnit: 'ml',
      baseQty: qty * VOL_TO_ML[u],
    }
  }
  // Never guess unverified cup/tbsp/piece densities; keep exact unit distinct
  return {
    unitGroup: `exact_${u || 'unit'}`,
    baseUnit: String(rawUnit || 'unit').trim(),
    baseQty: qty,
  }
}

function roundShoppingQty(val) {
  if (!Number.isFinite(val)) return 0
  if (val >= 100) return Math.round(val)
  if (val >= 10) return Math.round(val * 10) / 10
  return Math.round(val * 100) / 100
}

/**
 * Format ingredient quantity cleanly in Metric or Imperial units for display.
 */
export function formatGroceryDisplayQuantity(baseQty, baseUnit, measurementSystem = 'metric') {
  const qty = Number(baseQty) || 0
  const u = String(baseUnit || '').toLowerCase()

  if (measurementSystem === 'imperial') {
    if (u === 'g') {
      const oz = qty / 28.3495
      if (oz >= 16) return { qty: roundShoppingQty(oz / 16), unit: 'lb' }
      return { qty: roundShoppingQty(oz), unit: 'oz' }
    }
    if (u === 'ml') {
      const flOz = qty / 29.5735
      return { qty: roundShoppingQty(flOz), unit: 'fl oz' }
    }
  } else {
    if (u === 'g' && qty >= 1000) {
      return { qty: roundShoppingQty(qty / 1000), unit: 'kg' }
    }
    if (u === 'ml' && qty >= 1000) {
      return { qty: roundShoppingQty(qty / 1000), unit: 'L' }
    }
  }

  return { qty: roundShoppingQty(qty), unit: baseUnit }
}

/**
 * Consolidate a full 7-day weekly plan into a deduplicated, unit-safe, category-grouped grocery list
 * while preserving checked state, removed/hidden items, custom items, and pantry-staple toggle.
 */
export function consolidateWeeklyGroceryList({
  plan,
  groceryState = {},
  measurementSystem = 'metric',
} = {}) {
  const checkedSet = new Set(groceryState.checkedIds || [])
  const removedSet = new Set(groceryState.removedIds || [])
  const hideCompletedMeals = Boolean(groceryState.hideCompletedMeals)
  const hidePantryStaples = Boolean(groceryState.hidePantryStaples)
  const customItems = Array.isArray(groceryState.customItems) ? groceryState.customItems : []

  const consolidatedMap = new Map()
  const activeSlots = plan?.activeSlots || ['breakfast', 'lunch', 'snack', 'dinner']

  for (const dayName of DAYS_OF_WEEK) {
    const dayMeals = plan?.days?.[dayName]
    if (!dayMeals) continue

    for (const slotId of activeSlots) {
      const slotEntry = dayMeals[slotId]
      if (!slotEntry?.recipe) continue
      if (hideCompletedMeals && slotEntry.completed) continue

      const mult = Number(slotEntry.portionMultiplier) || 1
      const recipe = slotEntry.recipe

      for (const ing of recipe.ingredients || []) {
        const catalog = ing.ingredientId ? getCanonicalIngredient(ing.ingredientId) : null
        const canonicalId = ing.ingredientId || (ing.name || ing.id || '').trim().toLowerCase()
        const state = ing.state || catalog?.state || 'as_sold'
        const scaledRawQty = (Number(ing.quantity) || 0) * mult
        const norm = normalizeGroceryUnitAndQty(scaledRawQty, ing.unit)

        // Strict merge key: same canonical ingredient + same raw/cooked state + convertible unit group
        const lineKey = `${canonicalId}__${state}__${norm.unitGroup}`

        const category = GROCERY_CATEGORIES.includes(catalog?.groceryCategory || ing.category)
          ? catalog?.groceryCategory || ing.category
          : 'Other Ingredients'

        const mealRef = {
          day: dayName,
          slotId,
          recipeId: recipe.id,
          recipeName: recipe.name,
          amount: roundShoppingQty(norm.baseQty),
          unit: norm.baseUnit,
        }

        if (consolidatedMap.has(lineKey)) {
          const existing = consolidatedMap.get(lineKey)
          existing.exactBaseQty += norm.baseQty
          existing.mealRefs.push(mealRef)
        } else {
          consolidatedMap.set(lineKey, {
            id: lineKey,
            canonicalId,
            fdcId: catalog?.fdcId || ing.fdcId || null,
            name: catalog?.name || ing.name,
            state,
            category,
            pantryStaple: Boolean(catalog?.pantryStaple ?? ing.pantryStaple),
            exactBaseQty: norm.baseQty,
            baseUnit: norm.baseUnit,
            isCustom: false,
            mealRefs: [mealRef],
          })
        }
      }
    }
  }

  const allItems = []
  const hiddenByUser = []

  const processItem = (rawItem) => {
    const display = formatGroceryDisplayQuantity(
      rawItem.exactBaseQty ?? rawItem.quantity,
      rawItem.baseUnit ?? rawItem.unit,
      measurementSystem,
    )
    const item = {
      ...rawItem,
      displayQuantity: display.qty,
      displayUnit: display.unit,
      purchased: checkedSet.has(rawItem.id),
    }

    if (removedSet.has(item.id)) {
      hiddenByUser.push(item)
      return
    }
    if (hidePantryStaples && item.pantryStaple && !item.isCustom) {
      return
    }
    allItems.push(item)
  }

  for (const item of consolidatedMap.values()) {
    processItem(item)
  }

  for (const custom of customItems) {
    processItem({
      ...custom,
      isCustom: true,
      exactBaseQty: Number(custom.quantity) || 1,
      baseUnit: custom.unit || 'unit',
      mealRefs: custom.mealRefs || [],
    })
  }

  allItems.sort((a, b) => a.name.localeCompare(b.name))

  const grouped = GROCERY_CATEGORIES.map((category) => ({
    category,
    items: allItems.filter((i) => i.category === category),
  })).filter((g) => g.items.length > 0)

  const purchasedCount = allItems.filter((i) => i.purchased).length

  return {
    items: allItems,
    grouped,
    removedItems: hiddenByUser,
    totalCount: allItems.length,
    purchasedCount,
  }
}

/**
 * Format consolidated grocery list cleanly as plain text for clipboard copy.
 */
export function formatGroceryListAsText(consolidated) {
  if (!consolidated || !Array.isArray(consolidated.grouped) || consolidated.grouped.length === 0) {
    return ''
  }
  const lines = ['NutriCare Smart Weekly Grocery List', '===================================', '']
  for (const group of consolidated.grouped) {
    lines.push(`${group.category}:`)
    for (const item of group.items) {
      const check = item.purchased ? '[x]' : '[ ]'
      lines.push(`  ${check} ${item.name} — ${item.displayQuantity} ${item.displayUnit}`)
    }
    lines.push('')
  }
  return lines.join('\n')
}
