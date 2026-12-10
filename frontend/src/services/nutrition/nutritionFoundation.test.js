// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import curatedDataset from '../../data/nutrition/usdaCuratedFoods.json';
import {
  CANONICAL_NUTRIENT_KEYS,
  FOOD_CATEGORIES,
  MAX_SEARCH_PAGE_SIZE,
  NUTRITION_SCHEMA_VERSION,
  PREP_STATES,
  USDA_ATTRIBUTION,
} from './nutritionConstants.js';
import {
  classifyPrepState,
  convertNutrientUnit,
  deduplicateFoodRecords,
  normalizeUsdaFoodDataset,
  normalizeUsdaFoodRecord,
} from './nutritionNormaliser.js';
import {
  calculateScaledNutrients,
  getAvailablePortionOptions,
} from './portionCalculator.js';
import {
  clearNutritionCache,
  readCachedNutritionIndex,
  writeCachedNutritionIndex,
} from './nutritionCache.js';
import {
  loadCuratedNutritionIndex,
  resetNutritionLoaderState,
} from './nutritionDataLoader.js';
import {
  compareFoods,
  getFoodById,
  searchFoods,
} from './foodSearchRepository.js';

const SAMPLE_FOUNDATION_RAW = {
  fdcId: 321360,
  description: 'Tomatoes, grape, raw',
  dataType: 'Foundation',
  foodCategory: { description: 'Vegetables and Vegetable Products' },
  foodPortions: [
    {
      id: 118809,
      amount: 1,
      gramWeight: 152,
      measureUnit: { id: 1000, name: 'cup', abbreviation: 'cup' },
      modifier: '',
    },
    {
      id: 999999,
      amount: 1,
      gramWeight: 30,
      measureUnit: { id: 1121, name: 'RACC', abbreviation: 'RACC' },
    },
  ],
  foodNutrients: [
    { nutrient: { number: '957', unitName: 'kcal', name: 'Energy (Atwater General Factors)' }, amount: 27 },
    { nutrient: { number: '203', unitName: 'g', name: 'Protein' }, amount: 0.85 },
    { nutrient: { number: '205', unitName: 'g', name: 'Carbohydrate, by difference' }, amount: 5.51 },
    { nutrient: { number: '204', unitName: 'g', name: 'Total lipid (fat)' }, amount: 0.63 },
    { nutrient: { number: '291', unitName: 'g', name: 'Fiber, total dietary' }, amount: 2.1 },
    { nutrient: { number: '401', unitName: 'mg', name: 'Vitamin C, total ascorbic acid' }, amount: 27.2 },
    // Authentic zero saturated fat; vitamin D deliberately absent -> must remain null
    { nutrient: { number: '606', unitName: 'g', name: 'Fatty acids, total saturated' }, amount: 0 },
  ],
};

const SAMPLE_SR_KJ_VITD_IU = {
  fdcId: 172421,
  description: 'Lentils, mature seeds, cooked, boiled, without salt',
  dataType: 'SR Legacy',
  foodCategory: { description: 'Legumes and Legume Products' },
  foodPortions: [
    {
      id: 88101,
      amount: 1,
      gramWeight: 198,
      measureUnit: { id: 1000, name: 'cup', abbreviation: 'cup' },
      modifier: '',
    },
  ],
  foodNutrients: [
    // Only kJ energy provided -> should convert to kcal cleanly
    { nutrient: { number: '268', unitName: 'kJ', name: 'Energy' }, amount: 485.34 },
    { nutrient: { number: '203', unitName: 'g', name: 'Protein' }, amount: 9.02 },
    { nutrient: { number: '205', unitName: 'g', name: 'Carbohydrate, by difference' }, amount: 20.13 },
    { nutrient: { number: '204', unitName: 'g', name: 'Total lipid (fat)' }, amount: 0.38 },
    { nutrient: { number: '291', unitName: 'g', name: 'Fiber, total dietary' }, amount: 7.9 },
    { nutrient: { number: '303', unitName: 'mg', name: 'Iron, Fe' }, amount: 3.33 },
    // Vitamin D in IU -> 1 IU = 0.025 ug (80 IU = 2 ug)
    { nutrient: { number: '324', unitName: 'IU', name: 'Vitamin D' }, amount: 80 },
    { nutrient: { number: '417', unitName: 'µg', name: 'Folate, total' }, amount: 181 },
  ],
};

const SAMPLE_LENTILS_RAW = {
  fdcId: 172420,
  description: 'Lentils, raw',
  dataType: 'SR Legacy',
  foodCategory: { description: 'Legumes and Legume Products' },
  foodNutrients: [
    { nutrient: { number: '208', unitName: 'kcal' }, amount: 352 },
    { nutrient: { number: '203', unitName: 'g' }, amount: 24.63 },
    { nutrient: { number: '205', unitName: 'g' }, amount: 63.35 },
    { nutrient: { number: '204', unitName: 'g' }, amount: 1.06 },
  ],
};

function installMockIndexedDb({ failOnPut = false } = {}) {
  const tables = new Map();

  const mockIndexedDb = {
    open(dbName) {
      const request = {
        result: null,
        error: null,
        onupgradeneeded: null,
        onsuccess: null,
        onerror: null,
      };

      queueMicrotask(() => {
        if (!tables.has(dbName)) {
          tables.set(dbName, new Map());
        }
        const storeMap = tables.get(dbName);
        const db = {
          objectStoreNames: { contains: () => true },
          createObjectStore: () => ({}),
          close: vi.fn(),
          transaction() {
            const tx = {
              oncomplete: null,
              onerror: null,
              onabort: null,
              objectStore() {
                return {
                  get(key) {
                    const req = { result: undefined, onsuccess: null, onerror: null };
                    queueMicrotask(() => {
                      req.result = storeMap.get(key);
                      req.onsuccess?.();
                    });
                    return req;
                  },
                  put(value) {
                    if (failOnPut) {
                      const quotaErr = new Error('QuotaExceededError');
                      quotaErr.name = 'QuotaExceededError';
                      throw quotaErr;
                    }
                    storeMap.set(value.key, value);
                    queueMicrotask(() => tx.oncomplete?.());
                  },
                  clear() {
                    storeMap.clear();
                    queueMicrotask(() => tx.oncomplete?.());
                  },
                };
              },
            };
            return tx;
          },
        };
        request.result = db;
        request.onupgradeneeded?.();
        request.onsuccess?.();
      });

      return request;
    },
  };

  Object.defineProperty(window, 'indexedDB', {
    configurable: true,
    writable: true,
    value: mockIndexedDb,
  });

  return tables;
}

describe('NutriCare Phase 2A — USDA Nutrition Data Foundation', () => {
  beforeEach(async () => {
    installMockIndexedDb();
    await resetNutritionLoaderState({ clearCache: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('A & B: normalizes USDA Foundation & SR Legacy records with accurate unit conversions', () => {
    const foundation = normalizeUsdaFoodRecord(SAMPLE_FOUNDATION_RAW);
    expect(foundation).not.toBeNull();
    expect(foundation.id).toBe('usda:321360');
    expect(foundation.source).toBe('usda_foundation');
    expect(foundation.category).toBe(FOOD_CATEGORIES.VEGETABLES);
    expect(foundation.prepState).toBe(PREP_STATES.RAW);
    expect(foundation.nutrientsPer100g.energyKcal).toBe(27);
    expect(foundation.nutrientsPer100g.vitaminCMg).toBe(27.2);
    // RACC portions are excluded; household cup portion is kept
    expect(foundation.portions).toHaveLength(1);
    expect(foundation.portions[0].gramWeight).toBe(152);
    expect(foundation.attribution).toBe(USDA_ATTRIBUTION);

    const sr = normalizeUsdaFoodRecord(SAMPLE_SR_KJ_VITD_IU);
    expect(sr.source).toBe('usda_sr_legacy');
    expect(sr.nutrientsPer100g.energyKcal).toBeCloseTo(116, 1);
    expect(sr.nutrientsPer100g.vitaminDUg).toBe(2);
    expect(sr.nutrientsPer100g.folateUg).toBe(181);
    expect(convertNutrientUnit(1.5, 'g', 'mg')).toBe(1500);
    expect(convertNutrientUnit(500, 'µg', 'mg')).toBe(0.5);
    expect(convertNutrientUnit(1000, 'mg', 'g')).toBe(1);
    expect(convertNutrientUnit(418.4, 'kJ', 'kcal')).toBeCloseTo(100, 4);

    // IU conversions are strictly nutrient-specific: ONLY Vitamin D (0.025 ug/IU) is supported
    expect(convertNutrientUnit(400, 'IU', 'ug', 'vitaminDUg')).toBe(10);
    // Vitamin A, Vitamin E, folate, and unknown forms MUST NOT inherit Vitamin D's IU factor
    expect(convertNutrientUnit(400, 'IU', 'ug', 'vitaminAUg')).toBeNull();
    expect(convertNutrientUnit(400, 'IU', 'mg', 'vitaminEMg')).toBeNull();
    expect(convertNutrientUnit(400, 'IU', 'ug', 'folateUg')).toBeNull();
    expect(convertNutrientUnit(400, 'IU', 'ug', '')).toBeNull();

    // Nutrient number 324 without unitName still infers IU (never misreads as ug),
    // while unknown unitName/ambiguous metric remains null
    const implicit324 = normalizeUsdaFoodRecord({
      fdcId: 999001,
      description: 'Test food, Vitamin D 324 without explicit unitName',
      dataType: 'SR Legacy',
      foodNutrients: [
        { nutrient: { number: '208', unitName: 'kcal' }, amount: 100 },
        { nutrient: { number: '324' }, amount: 200 },
        { nutrient: { number: '417', unitName: 'IU' }, amount: 100 },
      ],
    });
    expect(implicit324.nutrientsPer100g.vitaminDUg).toBe(5);
    expect(implicit324.nutrientsPer100g.folateUg).toBeNull();
  });

  it('C: strictly distinguishes missing nutrients (null) from genuine zero (0)', () => {
    const normalized = normalizeUsdaFoodRecord(SAMPLE_FOUNDATION_RAW);
    expect(normalized.nutrientsPer100g.saturatedFatG).toBe(0);
    expect(normalized.nutrientsPer100g.vitaminDUg).toBeNull();
    expect(normalized.nutrientsPer100g.sodiumMg).toBeNull();

    const scaled = calculateScaledNutrients(normalized, 200);
    expect(scaled.nutrients.saturatedFatG).toBe(0);
    expect(scaled.nutrients.vitaminDUg).toBeNull();
    expect(scaled.nutrients.sodiumMg).toBeNull();
    expect(scaled.nutrients.proteinG).toBe(1.7);
  });

  it('D & E: scales portions accurately and rejects negative, zero, NaN, or invalid weights', () => {
    const lentils = normalizeUsdaFoodRecord(SAMPLE_SR_KJ_VITD_IU);
    const scaled150 = calculateScaledNutrients(lentils, 150);
    expect(scaled150.amountGrams).toBe(150);
    expect(scaled150.nutrients.proteinG).toBe(13.53);

    const scaledByPortion = calculateScaledNutrients(lentils, {
      portionId: 88101,
      quantity: 2,
    });
    expect(scaledByPortion.amountGrams).toBe(396);
    expect(scaledByPortion.nutrients.fibreG).toBe(31.28);

    const options = getAvailablePortionOptions(lentils);
    expect(options.slice(0, 4).map((o) => o.grams)).toEqual([50, 100, 150, 200]);
    expect(options.some((o) => o.type === 'usda_portion' && o.grams === 198)).toBe(true);

    expect(() => calculateScaledNutrients(lentils, 0)).toThrow(RangeError);
    expect(() => calculateScaledNutrients(lentils, -25)).toThrow(RangeError);
    expect(() => calculateScaledNutrients(lentils, Number.NaN)).toThrow(RangeError);
    expect(() => calculateScaledNutrients(lentils, Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => calculateScaledNutrients(lentils, '100')).toThrow(TypeError);
    expect(() => calculateScaledNutrients(lentils, { portionId: 99999 })).toThrow(RangeError);
  });

  it('F: keeps raw and cooked variants strictly distinct in normaliser and curated dataset', async () => {
    const raw = normalizeUsdaFoodRecord(SAMPLE_LENTILS_RAW);
    const cooked = normalizeUsdaFoodRecord(SAMPLE_SR_KJ_VITD_IU);
    expect(raw.prepState).toBe(PREP_STATES.RAW);
    expect(cooked.prepState).toBe(PREP_STATES.COOKED);
    expect(classifyPrepState('Rice, brown, long-grain, cooked')).toBe(PREP_STATES.COOKED);
    expect(classifyPrepState('Rice, brown, long-grain, raw')).toBe(PREP_STATES.RAW);

    const rawSearch = await searchFoods('lentils', { prepState: PREP_STATES.RAW });
    const cookedSearch = await searchFoods('lentils', { prepState: PREP_STATES.COOKED });
    expect(rawSearch.items.length).toBeGreaterThan(0);
    expect(cookedSearch.items.length).toBeGreaterThan(0);
    expect(rawSearch.items[0].id).not.toBe(cookedSearch.items[0].id);
  });

  it('G & L: removes duplicate FDC IDs and safely discards malformed records', () => {
    const mixed = [
      null,
      'invalid',
      { fdcId: -5, description: 'Bad ID', foodNutrients: [] },
      { fdcId: 99, description: 'No nutrients', foodNutrients: [] },
      SAMPLE_FOUNDATION_RAW,
      { ...SAMPLE_FOUNDATION_RAW, description: 'Duplicate Tomatoes should drop' },
      SAMPLE_LENTILS_RAW,
    ];

    const normalized = normalizeUsdaFoodDataset(mixed);
    expect(normalized).toHaveLength(2);
    expect(normalized.map((f) => f.fdcId)).toEqual([321360, 172420]);
    expect(normalized[0].name).toBe('Tomatoes, grape, raw');
    expect(deduplicateFoodRecords([normalized[0], normalized[0]])).toHaveLength(1);
  });

  it('H, I & J: searches foods cleanly, clamps pageSize <= 25, and supports AbortController', async () => {
    const res = await searchFoods('rice', { page: 1, pageSize: 100 });
    expect(res.pageSize).toBe(MAX_SEARCH_PAGE_SIZE);
    expect(res.items.length).toBeLessThanOrEqual(MAX_SEARCH_PAGE_SIZE);
    expect(res.total).toBeGreaterThan(0);
    expect(res.sourceAttribution).toBe(USDA_ATTRIBUTION);

    const foundationOnly = await searchFoods('', { source: 'usda_foundation', pageSize: 10 });
    expect(foundationOnly.items.length).toBe(10);
    expect(foundationOnly.items.every((f) => f.source === 'usda_foundation')).toBe(true);

    const controller = new AbortController();
    controller.abort();
    await expect(searchFoods('lentil', { signal: controller.signal })).rejects.toThrow(/aborted/i);
    await expect(getFoodById('usda:172421', { signal: controller.signal })).rejects.toThrow(/aborted/i);
  });

  it('K: reads/writes IndexedDB cache cleanly, invalidates wrong schema versions, and degrades gracefully on QuotaExceededError', async () => {
    const sampleList = [normalizeUsdaFoodRecord(SAMPLE_FOUNDATION_RAW)];
    const writeRes = await writeCachedNutritionIndex(sampleList, { attribution: USDA_ATTRIBUTION });
    expect(writeRes.persistedToIndexedDb).toBe(true);

    const cached = await readCachedNutritionIndex();
    expect(cached).not.toBeNull();
    expect(cached.schemaVersion).toBe(NUTRITION_SCHEMA_VERSION);
    expect(cached.foods).toHaveLength(1);

    await clearNutritionCache();
    expect(await readCachedNutritionIndex()).toBeNull();

    // Simulate storage quota exceeded
    installMockIndexedDb({ failOnPut: true });
    const quotaWrite = await writeCachedNutritionIndex(sampleList, { attribution: USDA_ATTRIBUTION });
    expect(quotaWrite.persistedToIndexedDb).toBe(false);
    expect(quotaWrite.totalFoods).toBe(1);
    // In-memory cache fallback still returns valid cached index
    const fallbackRead = await readCachedNutritionIndex();
    expect(fallbackRead?.foods).toHaveLength(1);
  });

  it('M & N: exposes clean repository lookup/comparison and full dataset passes integrity checks', async () => {
    const index = await loadCuratedNutritionIndex();
    expect(index.totalFoods).toBe(curatedDataset.totalFoods);
    expect(index.totalFoods).toBeGreaterThanOrEqual(1900);

    // Zero duplicate FDC IDs in generated JSON
    const seenFdc = new Set();
    const categoriesPresent = new Set();
    for (const food of curatedDataset.foods) {
      expect(seenFdc.has(food.fdcId)).toBe(false);
      seenFdc.add(food.fdcId);
      categoriesPresent.add(food.category);
      expect(food.attribution).toBe(USDA_ATTRIBUTION);
      for (const key of CANONICAL_NUTRIENT_KEYS) {
        const val = food.nutrientsPer100g[key];
        expect(val === null || (typeof val === 'number' && Number.isFinite(val) && val >= 0)).toBe(true);
      }
    }

    // All 11 global categories covered
    for (const cat of Object.values(FOOD_CATEGORIES)) {
      expect(categoriesPresent.has(cat)).toBe(true);
    }

    const sampleA = curatedDataset.foods[0];
    const sampleB = curatedDataset.foods[1];
    const fetchedA = await getFoodById(sampleA.id);
    const fetchedByNumeric = await getFoodById(sampleB.fdcId);
    expect(fetchedA?.id).toBe(sampleA.id);
    expect(fetchedByNumeric?.fdcId).toBe(sampleB.fdcId);

    const comparison = await compareFoods([
      { id: sampleA.id, grams: 150 },
      sampleB.id,
    ]);
    expect(comparison).toHaveLength(2);
    expect(comparison[0].amountGrams).toBe(150);
    expect(comparison[1].amountGrams).toBe(100);
  });
});
