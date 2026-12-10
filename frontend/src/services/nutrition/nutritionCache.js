import {
  NUTRITION_CACHE_CONFIG,
  NUTRITION_SCHEMA_VERSION,
} from './nutritionConstants.js';
import { deduplicateFoodRecords } from './nutritionNormaliser.js';

const memoryStore = new Map();

function hasIndexedDb() {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openNutritionDb() {
  return new Promise((resolve, reject) => {
    if (!hasIndexedDb()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    try {
      const request = window.indexedDB.open(
        NUTRITION_CACHE_CONFIG.dbName,
        NUTRITION_CACHE_CONFIG.dbVersion
      );

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(NUTRITION_CACHE_CONFIG.storeName)) {
          db.createObjectStore(NUTRITION_CACHE_CONFIG.storeName, { keyPath: 'key' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(request.error || new Error('Failed to open nutrition cache DB'));
    } catch (error) {
      reject(error);
    }
  });
}

function validateEnvelope(record) {
  if (!record || typeof record !== 'object') return false;
  if (record.schemaVersion !== NUTRITION_SCHEMA_VERSION) return false;
  if (!Array.isArray(record.foods) || record.foods.length === 0) return false;
  return true;
}

/**
 * Read cached normalized USDA food dataset from IndexedDB (with memory fallback).
 * Returns `null` on miss, corruption, or schema version mismatch.
 */
export async function readCachedNutritionIndex(
  key = NUTRITION_CACHE_CONFIG.datasetKey
) {
  const memEntry = memoryStore.get(key);
  if (validateEnvelope(memEntry)) {
    return memEntry;
  }

  let db = null;
  try {
    db = await openNutritionDb();
    const record = await new Promise((resolve) => {
      const tx = db.transaction(NUTRITION_CACHE_CONFIG.storeName, 'readonly');
      const store = tx.objectStore(NUTRITION_CACHE_CONFIG.storeName);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });

    if (!validateEnvelope(record)) {
      return null;
    }

    memoryStore.set(key, record);
    return record;
  } catch {
    return null;
  } finally {
    if (db && typeof db.close === 'function') {
      db.close();
    }
  }
}

/**
 * Persist normalized USDA dataset cleanly to IndexedDB (deduplicated, versioned)
 * with graceful handling for QuotaExceededError or private-browsing IndexedDB restrictions.
 */
export async function writeCachedNutritionIndex(
  foods,
  metadata = {},
  key = NUTRITION_CACHE_CONFIG.datasetKey
) {
  if (!Array.isArray(foods) || foods.length === 0) {
    return { persistedToIndexedDb: false, totalFoods: 0 };
  }

  const deduplicated = deduplicateFoodRecords(foods);
  const envelope = {
    key,
    schemaVersion: NUTRITION_SCHEMA_VERSION,
    cachedAt: Date.now(),
    totalFoods: deduplicated.length,
    attribution: metadata.attribution || '',
    sources: metadata.sources || {},
    foods: deduplicated,
  };

  // Always retain in-memory fallback immediately
  memoryStore.set(key, envelope);

  let db = null;
  try {
    db = await openNutritionDb();
    const wrote = await new Promise((resolve) => {
      try {
        const tx = db.transaction(NUTRITION_CACHE_CONFIG.storeName, 'readwrite');
        const store = tx.objectStore(NUTRITION_CACHE_CONFIG.storeName);
        store.put(envelope);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
        tx.onabort = () => resolve(false);
      } catch {
        resolve(false);
      }
    });

    return {
      persistedToIndexedDb: wrote,
      totalFoods: deduplicated.length,
    };
  } catch {
    // Graceful degradation on QuotaExceededError or unavailable IndexedDB
    return {
      persistedToIndexedDb: false,
      totalFoods: deduplicated.length,
    };
  } finally {
    if (db && typeof db.close === 'function') {
      db.close();
    }
  }
}

/**
 * Clear cached nutrition dataset from both memory and IndexedDB.
 */
export async function clearNutritionCache() {
  memoryStore.clear();

  let db = null;
  try {
    db = await openNutritionDb();
    await new Promise((resolve) => {
      const tx = db.transaction(NUTRITION_CACHE_CONFIG.storeName, 'readwrite');
      const store = tx.objectStore(NUTRITION_CACHE_CONFIG.storeName);
      store.clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore when IndexedDB is unavailable
  } finally {
    if (db && typeof db.close === 'function') {
      db.close();
    }
  }
}
