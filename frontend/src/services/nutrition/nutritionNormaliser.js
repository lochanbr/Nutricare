import {
  CANONICAL_NUTRIENT_KEYS,
  FOOD_CATEGORIES,
  NUTRIENT_UNITS,
  PREP_STATES,
  USDA_ATTRIBUTION,
  USDA_DATASET_METADATA,
  USDA_NUTRIENT_ID_MAP,
  USDA_NUTRIENT_NUMBER_PRIORITY,
} from './nutritionConstants.js';

const IU_TO_UG_FACTORS_BY_CANONICAL_KEY = Object.freeze({
  // Vitamin D (cholecalciferol / ergocalciferol): 1 IU = 0.025 ug (exact WHO/USDA standard).
  // Deliberately NO generic IU factor: Vitamin A, Vitamin E, and unmapped nutrients must never
  // inherit this rule because their IU equivalencies depend on specific chemical vitamers.
  vitaminDUg: 0.025,
});

const IMPLIED_UNIT_BY_USDA_NUMBER = Object.freeze({
  208: 'kcal',
  957: 'kcal',
  958: 'kcal',
  268: 'kj',
  203: 'g',
  205: 'g',
  '205.2': 'g',
  204: 'g',
  606: 'g',
  291: 'g',
  293: 'g',
  307: 'mg',
  303: 'mg',
  301: 'mg',
  306: 'mg',
  401: 'mg',
  328: 'ug',
  324: 'iu',
  417: 'ug',
  432: 'ug',
  435: 'ug',
});

const IMPLIED_UNIT_BY_USDA_ID = Object.freeze({
  1008: 'kcal',
  2047: 'kcal',
  2048: 'kcal',
  1062: 'kj',
  1003: 'g',
  1005: 'g',
  1004: 'g',
  1258: 'g',
  1079: 'g',
  1093: 'mg',
  1089: 'mg',
  1087: 'mg',
  1092: 'mg',
  1162: 'mg',
  1114: 'ug',
  1110: 'iu',
  1177: 'ug',
});

const NUMBER_TO_KEY = (() => {
  const map = new Map();
  for (const [canonicalKey, numbers] of Object.entries(USDA_NUTRIENT_NUMBER_PRIORITY)) {
    numbers.forEach((num, rank) => {
      map.set(String(num), { canonicalKey, rank });
    });
  }
  return map;
})();

function roundNutrient(value, canonicalKey) {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  if (canonicalKey === 'energyKcal') {
    return Math.round(value * 10) / 10;
  }
  return Math.round(value * 1000) / 1000;
}

/**
 * Normalize unit text across Unicode micro symbols and casing.
 */
export function normalizeUnitName(unitName) {
  if (!unitName || typeof unitName !== 'string') return '';
  const cleaned = unitName.trim().toLowerCase().replace('µ', 'u').replace('μ', 'u');
  if (cleaned === 'mcg' || cleaned === 'ug') return 'ug';
  if (cleaned === 'kcal') return 'kcal';
  if (cleaned === 'kj') return 'kj';
  if (cleaned === 'iu') return 'iu';
  if (cleaned === 'mg') return 'mg';
  if (cleaned === 'g') return 'g';
  if (cleaned === 'kg') return 'kg';
  return cleaned;
}

/**
 * Convert an incoming USDA nutrient amount from `sourceUnit` into `targetUnit`.
 * Returns `null` if conversion is undefined or amount is invalid (never coerces missing -> 0).
 */
export function convertNutrientUnit(amount, sourceUnit, targetUnit, canonicalKey = '') {
  if (amount === null || amount === undefined || typeof amount !== 'number' || !Number.isFinite(amount)) {
    return null;
  }

  const from = normalizeUnitName(sourceUnit);
  const to = normalizeUnitName(targetUnit);

  if (!from || from === to) return amount;

  if (to === 'kcal' && from === 'kj') {
    return amount / 4.184;
  }

  if (to === 'g') {
    if (from === 'kg') return amount * 1000;
    if (from === 'mg') return amount / 1000;
    if (from === 'ug') return amount / 1_000_000;
  }

  if (to === 'mg') {
    if (from === 'g') return amount * 1000;
    if (from === 'ug') return amount / 1000;
    if (from === 'kg') return amount * 1_000_000;
  }

  if (to === 'ug') {
    if (from === 'mg') return amount * 1000;
    if (from === 'g') return amount * 1_000_000;
    if (from === 'iu') {
      const factor = IU_TO_UG_FACTORS_BY_CANONICAL_KEY[canonicalKey];
      return typeof factor === 'number' ? amount * factor : null;
    }
  }

  return null;
}

/**
 * Create an empty 100g nutrients object where all unavailable values default to `null`.
 */
export function createEmptyNutrientsPer100g() {
  const result = {};
  for (const key of CANONICAL_NUTRIENT_KEYS) {
    result[key] = null;
  }
  return result;
}

/**
 * Extract canonical nutrients per 100g from USDA `foodNutrients[]`.
 * - Missing nutrients remain `null`.
 * - Authentic USDA `0` values remain `0`.
 */
export function extractNutrientsPer100g(foodNutrients) {
  const nutrients = createEmptyNutrientsPer100g();
  if (!Array.isArray(foodNutrients)) return nutrients;

  const bestRankByKey = new Map();

  for (const entry of foodNutrients) {
    if (!entry || typeof entry !== 'object') continue;

    // Supports both official USDA nested shape `{ nutrient: { number, id, unitName }, amount }`
    // and flattened fixture shapes `{ number, unitName, amount }`.
    const nutrientMeta = entry.nutrient && typeof entry.nutrient === 'object' ? entry.nutrient : entry;
    const rawNumber = nutrientMeta.number !== undefined && nutrientMeta.number !== null
      ? String(nutrientMeta.number).trim()
      : '';
    const rawId = nutrientMeta.id !== undefined && nutrientMeta.id !== null ? Number(nutrientMeta.id) : null;
    const rawUnit = nutrientMeta.unitName || entry.unitName || '';
    const amount = entry.amount;

    let match = rawNumber ? NUMBER_TO_KEY.get(rawNumber) : null;
    if (!match && rawId !== null && USDA_NUTRIENT_ID_MAP[rawId]) {
      match = { canonicalKey: USDA_NUTRIENT_ID_MAP[rawId], rank: 99 };
    }
    if (!match) continue;

    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) continue;

    const { canonicalKey, rank } = match;
    const targetUnit = NUTRIENT_UNITS[canonicalKey];
    const impliedUnit =
      (rawNumber && IMPLIED_UNIT_BY_USDA_NUMBER[rawNumber]) ||
      (rawId !== null && IMPLIED_UNIT_BY_USDA_ID[rawId]) ||
      '';
    const unitToUse = rawUnit || impliedUnit;
    if (!unitToUse) continue;
    const converted = convertNutrientUnit(amount, unitToUse, targetUnit, canonicalKey);
    if (converted === null) continue;

    const currentBestRank = bestRankByKey.has(canonicalKey)
      ? bestRankByKey.get(canonicalKey)
      : Infinity;

    if (rank < currentBestRank) {
      bestRankByKey.set(canonicalKey, rank);
      nutrients[canonicalKey] = roundNutrient(converted, canonicalKey);
    }
  }

  return nutrients;
}

/**
 * Classify preparation state from food description so raw and cooked variants
 * (e.g. lentils raw vs lentils boiled) remain strictly distinct.
 */
export function classifyPrepState(description = '') {
  const text = String(description).toLowerCase();

  if (/\b(cooked|boiled|steamed|baked|grilled|simmered|braised|poached|stewed|fried|microwaved|prepared|broiled)\b/.test(text)) {
    return PREP_STATES.COOKED;
  }
  if (/\b(roasted|toasted|dry roasted|oil roasted)\b/.test(text)) {
    return PREP_STATES.ROASTED;
  }
  if (/\b(canned|tinned|brine|in water|in syrup|in oil)\b/.test(text)) {
    return PREP_STATES.CANNED;
  }
  if (/\b(frozen)\b/.test(text)) {
    return PREP_STATES.FROZEN;
  }
  if (/\b(dried|dehydrated|dry|sun-dried|powder)\b/.test(text)) {
    return PREP_STATES.DRIED;
  }
  if (/\b(raw|fresh|uncooked|mature seeds, raw)\b/.test(text)) {
    return PREP_STATES.RAW;
  }
  return PREP_STATES.UNSPECIFIED;
}

/**
 * Map USDA foodCategory description + item description onto NutriCare's global food categories.
 */
export function classifyGlobalFoodCategory(rawCategory = '', description = '') {
  const cat = String(rawCategory).toLowerCase();
  const desc = String(description).toLowerCase();

  if (/\b(rice|millet|ragi|sorghum|jowar|bajra|quinoa|buckwheat|amaranth|barley|teff)\b/.test(desc)) {
    return FOOD_CATEGORIES.RICE_MILLETS;
  }
  if (cat.includes('cereal') || cat.includes('grain') || cat.includes('pasta') || cat.includes('baked')) {
    return FOOD_CATEGORIES.GRAINS_CEREALS;
  }
  if (cat.includes('legume')) {
    return FOOD_CATEGORIES.PULSES_LEGUMES;
  }
  if (cat.includes('vegetable')) {
    return FOOD_CATEGORIES.VEGETABLES;
  }
  if (cat.includes('fruit')) {
    return FOOD_CATEGORIES.FRUITS;
  }
  if (cat.includes('nut') || cat.includes('seed')) {
    return FOOD_CATEGORIES.NUTS_SEEDS;
  }
  if (cat.includes('dairy') || cat.includes('egg')) {
    return FOOD_CATEGORIES.DAIRY_EGGS;
  }
  if (cat.includes('finfish') || cat.includes('shellfish') || cat.includes('fish')) {
    return FOOD_CATEGORIES.FISH_SEAFOOD;
  }
  if (cat.includes('poultry') || cat.includes('beef') || cat.includes('pork') || cat.includes('lamb')) {
    return FOOD_CATEGORIES.POULTRY_MEAT;
  }
  if (cat.includes('fat') || cat.includes('oil')) {
    return FOOD_CATEGORIES.OILS_FATS;
  }
  return FOOD_CATEGORIES.HERBS_SPICES_OTHER;
}

/**
 * Normalize valid USDA portions with positive gramWeight.
 * Excludes FDA RACC reference blocks and never invents unverified household spoon/cup weights.
 */
export function normalizeFoodPortions(foodPortions) {
  if (!Array.isArray(foodPortions)) return [];

  const portions = [];
  for (const portion of foodPortions) {
    if (!portion || typeof portion !== 'object') continue;
    const gramWeight = Number(portion.gramWeight);
    if (!Number.isFinite(gramWeight) || gramWeight <= 0) continue;

    const unitName = portion.measureUnit?.name ? String(portion.measureUnit.name).trim() : '';
    const unitLower = unitName.toLowerCase();
    if (unitLower === 'racc') continue;

    const amount = Number.isFinite(Number(portion.amount)) && Number(portion.amount) > 0
      ? Number(portion.amount)
      : 1;
    const modifier = portion.modifier ? String(portion.modifier).trim() : '';

    const cleanUnit = unitLower && unitLower !== 'undetermined' ? unitName : '';
    const parts = [String(amount)];
    if (cleanUnit) parts.push(cleanUnit);
    if (modifier) parts.push(cleanUnit ? `(${modifier})` : modifier);

    const description = parts.join(' ').trim();
    if (!description) continue;

    portions.push({
      id: portion.id ?? `portion:${portions.length + 1}`,
      description,
      gramWeight: Math.round(gramWeight * 100) / 100,
      amount,
      ...(modifier ? { modifier } : {}),
    });
  }

  return portions;
}

/**
 * Validate whether a raw USDA record has required identity and nutrient structure.
 */
export function isValidUsdaFoodRecord(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return false;
  const fdcId = Number(record.fdcId);
  if (!Number.isInteger(fdcId) || fdcId <= 0) return false;
  if (typeof record.description !== 'string' || record.description.trim().length < 2) return false;
  if (!Array.isArray(record.foodNutrients) || record.foodNutrients.length === 0) return false;
  return true;
}

function resolveDatasetMeta(record, explicitSource) {
  if (explicitSource === 'usda_foundation' || record.dataType === 'Foundation') {
    return USDA_DATASET_METADATA.foundation;
  }
  return USDA_DATASET_METADATA.sr_legacy;
}

/**
 * Normalizes a single USDA FoodData Central JSON record into NutriCare's canonical food schema.
 * Returns `null` if the record is malformed or lacks at least one core macronutrient/energy measurement.
 */
export function normalizeUsdaFoodRecord(record, options = {}) {
  if (!isValidUsdaFoodRecord(record)) {
    return null;
  }

  const fdcId = Number(record.fdcId);
  const originalDescription = record.description.trim();
  const meta = resolveDatasetMeta(record, options.source);
  const rawCategory =
    typeof record.foodCategory === 'string'
      ? record.foodCategory.trim()
      : record.foodCategory?.description
        ? String(record.foodCategory.description).trim()
        : '';

  const nutrientsPer100g = extractNutrientsPer100g(record.foodNutrients);

  // Reject broken placeholder entries that lack any energy AND macronutrient measurement
  const hasAnyCoreMeasurement =
    nutrientsPer100g.energyKcal !== null ||
    nutrientsPer100g.proteinG !== null ||
    nutrientsPer100g.carbsG !== null ||
    nutrientsPer100g.fatG !== null;

  if (!hasAnyCoreMeasurement) {
    return null;
  }

  const category = classifyGlobalFoodCategory(rawCategory, originalDescription);
  const prepState = classifyPrepState(originalDescription);
  const portions = normalizeFoodPortions(record.foodPortions);

  return {
    id: `usda:${fdcId}`,
    fdcId,
    name: originalDescription,
    originalDescription,
    source: meta.source,
    dataType: meta.dataType,
    dataYear: meta.dataYear,
    category,
    rawCategory: rawCategory || 'Uncategorized',
    prepState,
    nutrientsPer100g,
    portions,
    localizedLabels: {
      en: originalDescription,
    },
    attribution: USDA_ATTRIBUTION,
  };
}

/**
 * Deduplicate normalized food records by `fdcId` (or `id`), preserving the first occurrence
 * (e.g. Foundation Foods priority over SR Legacy when merged in order).
 */
export function deduplicateFoodRecords(records) {
  if (!Array.isArray(records)) return [];
  const seen = new Set();
  const deduplicated = [];

  for (const item of records) {
    if (!item || typeof item !== 'object') continue;
    const key = Number.isInteger(item.fdcId) ? item.fdcId : item.id;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduplicated.push(item);
  }

  return deduplicated;
}

/**
 * Normalize and deduplicate a mixed list of raw USDA JSON records, safely discarding malformed items.
 */
export function normalizeUsdaFoodDataset(rawRecords, options = {}) {
  if (!Array.isArray(rawRecords)) return [];
  const normalized = [];

  for (const record of rawRecords) {
    const item = normalizeUsdaFoodRecord(record, options);
    if (item) {
      normalized.push(item);
    }
  }

  return deduplicateFoodRecords(normalized);
}
