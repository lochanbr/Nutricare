import {
  CANONICAL_NUTRIENT_KEYS,
  STANDARD_GRAM_PRESETS,
} from './nutritionConstants.js';

function roundScaledValue(value, key) {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  if (key === 'energyKcal') {
    return Math.round(value * 10) / 10;
  }
  return Math.round(value * 100) / 100;
}

/**
 * Resolve input portion argument (gram number, `{ grams }`, `{ portion, quantity }`,
 * or `{ portionId, quantity }`) into a validated gram weight.
 */
export function resolveGramAmount(food, amountOrOption = 100) {
  if (!food || typeof food !== 'object' || !food.nutrientsPer100g) {
    throw new TypeError('Valid normalized food object with nutrientsPer100g is required.');
  }

  let grams;
  let sourcePortion = null;

  if (typeof amountOrOption === 'number') {
    grams = amountOrOption;
  } else if (amountOrOption && typeof amountOrOption === 'object') {
    if (amountOrOption.grams !== undefined) {
      grams = Number(amountOrOption.grams);
    } else if (amountOrOption.portion || amountOrOption.portionId !== undefined) {
      const targetPortion =
        amountOrOption.portion ||
        (Array.isArray(food.portions)
          ? food.portions.find((p) => String(p.id) === String(amountOrOption.portionId))
          : null);

      if (!targetPortion) {
        throw new RangeError('Requested USDA portion was not found on this food.');
      }
      const portionWeight = Number(targetPortion.gramWeight);
      if (!Number.isFinite(portionWeight) || portionWeight <= 0) {
        throw new RangeError('USDA portion must have a positive gramWeight.');
      }

      const quantity =
        amountOrOption.quantity !== undefined ? Number(amountOrOption.quantity) : 1;
      if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new RangeError('Portion quantity must be a positive finite number.');
      }

      grams = portionWeight * quantity;
      sourcePortion = {
        ...targetPortion,
        quantity,
      };
    } else {
      throw new TypeError('Provide a positive gram number, { grams }, or { portion, quantity }.');
    }
  } else {
    throw new TypeError('Serving size must be a positive finite number of grams.');
  }

  if (typeof grams !== 'number' || !Number.isFinite(grams) || grams <= 0) {
    throw new RangeError('Serving gram weight must be a positive finite number.');
  }

  return {
    amountGrams: Math.round(grams * 100) / 100,
    sourcePortion,
  };
}

/**
 * Strictly scale a food's per-100g nutrients using `(amountInGrams / 100) * nutrientPer100g`.
 * Missing nutrients (`null`) remain `null` and are never coerced to `0`.
 */
export function calculateScaledNutrients(food, amountOrOption = 100) {
  const { amountGrams, sourcePortion } = resolveGramAmount(food, amountOrOption);
  const scaleFactor = amountGrams / 100;
  const scaled = {};

  for (const key of CANONICAL_NUTRIENT_KEYS) {
    const baseValue = food.nutrientsPer100g[key];
    if (baseValue === null || baseValue === undefined) {
      scaled[key] = null;
    } else if (typeof baseValue === 'number' && Number.isFinite(baseValue)) {
      scaled[key] = roundScaledValue(baseValue * scaleFactor, key);
    } else {
      scaled[key] = null;
    }
  }

  return {
    foodId: food.id,
    fdcId: food.fdcId,
    name: food.name,
    amountGrams,
    scaleFactor: Math.round(scaleFactor * 10000) / 10000,
    sourcePortion,
    nutrients: scaled,
  };
}

/**
 * List available serving options for UI dropdowns: standard gram presets (50g, 100g, 150g, 200g)
 * plus verified USDA portions with positive gram weights. Never invents unverified household cups/spoons.
 */
export function getAvailablePortionOptions(food) {
  const presets = STANDARD_GRAM_PRESETS.map((grams) => ({
    type: 'grams',
    label: `${grams} g`,
    grams,
    isDefault: grams === 100,
  }));

  if (!food || !Array.isArray(food.portions)) {
    return presets;
  }

  const usdaPortions = food.portions
    .filter((p) => p && Number.isFinite(Number(p.gramWeight)) && Number(p.gramWeight) > 0)
    .map((p) => ({
      type: 'usda_portion',
      portionId: p.id,
      label: `${p.description} (${p.gramWeight} g)`,
      grams: p.gramWeight,
      portion: p,
      isDefault: false,
    }));

  return [...presets, ...usdaPortions];
}

/**
 * Scale and compare multiple normalized foods side by side.
 */
export function compareScaledFoods(entries) {
  if (!Array.isArray(entries) || entries.length === 0) {
    return [];
  }

  return entries.map((entry) => {
    if (!entry || typeof entry !== 'object') {
      throw new TypeError('Each comparison entry must be an object with { food, grams? }.');
    }
    const food = entry.food;
    const option = entry.portion
      ? { portion: entry.portion, quantity: entry.quantity ?? 1 }
      : entry.grams ?? 100;
    return {
      food,
      ...calculateScaledNutrients(food, option),
    };
  });
}
