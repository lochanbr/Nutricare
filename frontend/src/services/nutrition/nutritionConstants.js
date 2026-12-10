/**
 * Canonical constants, verified USDA nutrient mappings, category taxonomy,
 * and CC0 attribution metadata for NutriCare's nutrition foundation.
 */

export const NUTRITION_SCHEMA_VERSION = 1;

export const USDA_ATTRIBUTION =
  'U.S. Department of Agriculture, Agricultural Research Service. FoodData Central, fdc.nal.usda.gov.';

export const USDA_DATASET_METADATA = Object.freeze({
  foundation: {
    source: 'usda_foundation',
    dataType: 'Foundation',
    dataYear: '2026-10',
    downloadUrl:
      'https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_foundation_food_json_2026-10-29.zip',
  },
  sr_legacy: {
    source: 'usda_sr_legacy',
    dataType: 'SR Legacy',
    dataYear: '2018-04',
    downloadUrl:
      'https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_json_2018-04.zip',
  },
});

export const CANONICAL_NUTRIENT_KEYS = Object.freeze([
  'energyKcal',
  'proteinG',
  'carbsG',
  'fatG',
  'saturatedFatG',
  'fibreG',
  'sodiumMg',
  'ironMg',
  'calciumMg',
  'potassiumMg',
  'vitaminCMg',
  'vitaminDUg',
  'folateUg',
]);

export const NUTRIENT_UNITS = Object.freeze({
  energyKcal: 'kcal',
  proteinG: 'g',
  carbsG: 'g',
  fatG: 'g',
  saturatedFatG: 'g',
  fibreG: 'g',
  sodiumMg: 'mg',
  ironMg: 'mg',
  calciumMg: 'mg',
  potassiumMg: 'mg',
  vitaminCMg: 'mg',
  vitaminDUg: 'ug',
  folateUg: 'ug',
});

/**
 * Priority-ordered USDA nutrient numbers for each canonical field.
 * Verified against Foundation Foods (2026-10-29) and SR Legacy (2018-04) JSON exports.
 */
export const USDA_NUTRIENT_NUMBER_PRIORITY = Object.freeze({
  energyKcal: ['208', '957', '958', '268'],
  proteinG: ['203'],
  carbsG: ['205', '205.2'],
  fatG: ['204'],
  saturatedFatG: ['606'],
  fibreG: ['291', '293'],
  sodiumMg: ['307'],
  ironMg: ['303'],
  calciumMg: ['301'],
  potassiumMg: ['306'],
  vitaminCMg: ['401'],
  vitaminDUg: ['328', '324'],
  folateUg: ['417', '432', '435'],
});

/**
 * Fallback USDA nutrient IDs when `nutrient.number` is omitted in partial exports.
 */
export const USDA_NUTRIENT_ID_MAP = Object.freeze({
  1008: 'energyKcal',
  2047: 'energyKcal',
  2048: 'energyKcal',
  1062: 'energyKcal',
  1003: 'proteinG',
  1005: 'carbsG',
  1004: 'fatG',
  1258: 'saturatedFatG',
  1079: 'fibreG',
  1093: 'sodiumMg',
  1089: 'ironMg',
  1087: 'calciumMg',
  1092: 'potassiumMg',
  1162: 'vitaminCMg',
  1114: 'vitaminDUg',
  1110: 'vitaminDUg',
  1177: 'folateUg',
});

export const FOOD_CATEGORIES = Object.freeze({
  GRAINS_CEREALS: 'grains_cereals',
  RICE_MILLETS: 'rice_millets',
  PULSES_LEGUMES: 'pulses_legumes',
  VEGETABLES: 'vegetables',
  FRUITS: 'fruits',
  NUTS_SEEDS: 'nuts_seeds',
  DAIRY_EGGS: 'dairy_eggs',
  FISH_SEAFOOD: 'fish_seafood',
  POULTRY_MEAT: 'poultry_meat',
  OILS_FATS: 'oils_fats',
  HERBS_SPICES_OTHER: 'herbs_spices_other',
});

export const PREP_STATES = Object.freeze({
  RAW: 'raw',
  COOKED: 'cooked',
  DRIED: 'dried',
  ROASTED: 'roasted',
  CANNED: 'canned',
  FROZEN: 'frozen',
  UNSPECIFIED: 'unspecified',
});

export const DEFAULT_SEARCH_PAGE_SIZE = 20;
export const MAX_SEARCH_PAGE_SIZE = 25;
export const STANDARD_GRAM_PRESETS = Object.freeze([50, 100, 150, 200]);

export const NUTRITION_CACHE_CONFIG = Object.freeze({
  dbName: 'nutricare_nutrition_cache_db',
  storeName: 'nutrition_datasets',
  dbVersion: 1,
  datasetKey: 'usda_curated_index_v1',
  maxSearchHistoryEntries: 50,
});
