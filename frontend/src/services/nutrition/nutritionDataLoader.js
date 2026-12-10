import {
  NUTRITION_SCHEMA_VERSION,
  USDA_ATTRIBUTION,
} from './nutritionConstants.js';
import { deduplicateFoodRecords } from './nutritionNormaliser.js';
import {
  clearNutritionCache,
  readCachedNutritionIndex,
  writeCachedNutritionIndex,
} from './nutritionCache.js';

let activeLoadPromise = null;
let inMemoryIndex = null;

function buildIndexStructure(foods, metadata = {}) {
  const uniqueFoods = deduplicateFoodRecords(foods);
  const byId = new Map();
  const byFdcId = new Map();

  for (const food of uniqueFoods) {
    byId.set(food.id, food);
    byFdcId.set(food.fdcId, food);
  }

  return {
    schemaVersion: NUTRITION_SCHEMA_VERSION,
    attribution: metadata.attribution || USDA_ATTRIBUTION,
    sources: metadata.sources || {},
    totalFoods: uniqueFoods.length,
    foods: uniqueFoods,
    byId,
    byFdcId,
  };
}

/**
 * Lazy-load the curated normalized USDA dataset via Vite dynamic import()
 * so initial homepage JS bundles remain untouched, caching the result in IndexedDB.
 */
export async function loadCuratedNutritionIndex(options = {}) {
  const { forceRefresh = false } = options;

  if (!forceRefresh && inMemoryIndex) {
    return inMemoryIndex;
  }

  if (!forceRefresh && activeLoadPromise) {
    return activeLoadPromise;
  }

  activeLoadPromise = (async () => {
    try {
      if (!forceRefresh) {
        const cached = await readCachedNutritionIndex();
        if (cached && Array.isArray(cached.foods) && cached.foods.length > 0) {
          inMemoryIndex = buildIndexStructure(cached.foods, cached);
          return inMemoryIndex;
        }
      }

      // Dynamic import keeps 152 KB gzipped USDA JSON strictly out of the initial entry bundle
      const module = await import('../../data/nutrition/usdaCuratedFoods.json');
      const dataset = module?.default ?? module;

      if (!dataset || !Array.isArray(dataset.foods)) {
        throw new Error('Curated USDA dataset failed integrity check.');
      }

      const index = buildIndexStructure(dataset.foods, dataset);
      inMemoryIndex = index;

      // Cache asynchronously without blocking return if IndexedDB quota is tight
      await writeCachedNutritionIndex(index.foods, {
        attribution: index.attribution,
        sources: index.sources,
      });

      return index;
    } finally {
      activeLoadPromise = null;
    }
  })();

  return activeLoadPromise;
}

/**
 * Reset in-memory loader index and optionally clear IndexedDB cache (useful in tests / upgrades).
 */
export async function resetNutritionLoaderState(options = {}) {
  inMemoryIndex = null;
  activeLoadPromise = null;
  if (options.clearCache) {
    await clearNutritionCache();
  }
}
