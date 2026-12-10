import {
  DEFAULT_SEARCH_PAGE_SIZE,
  MAX_SEARCH_PAGE_SIZE,
  USDA_ATTRIBUTION,
} from './nutritionConstants.js';
import { loadCuratedNutritionIndex } from './nutritionDataLoader.js';
import {
  calculateScaledNutrients,
  compareScaledFoods,
} from './portionCalculator.js';

let remoteAdapter = null;

/**
 * Optional extension hook reserved for Phase 2B+ / future FastAPI backend nutrition adapter.
 * No live USDA network calls or API keys are active in Phase 2A.
 */
export function setRemoteNutritionAdapter(adapter) {
  remoteAdapter = adapter && typeof adapter === 'object' ? adapter : null;
}

function throwIfAborted(signal) {
  if (signal?.aborted) {
    const err = new Error('The nutrition request was aborted.');
    err.name = 'AbortError';
    throw err;
  }
}

function computeSearchRelevance(food, lowerQuery, tokens) {
  const lowerName = food.name.toLowerCase();
  const firstSegment = lowerName.split(',')[0].trim();

  if (firstSegment === lowerQuery) return 100;
  if (lowerName.startsWith(lowerQuery)) return 85;
  if (firstSegment.startsWith(lowerQuery)) return 75;
  if (tokens.every((token) => firstSegment.includes(token))) return 60;
  if (lowerName.includes(lowerQuery)) return 45;
  return 20;
}

/**
 * Search curated offline USDA foods cleanly with pagination capped at 25 results/page,
 * category/source/preparation-state filters, and AbortController cancellation support.
 */
export async function searchFoods(query = '', options = {}) {
  const {
    category = null,
    source = null,
    prepState = null,
    page = 1,
    pageSize = DEFAULT_SEARCH_PAGE_SIZE,
    signal,
  } = options;

  throwIfAborted(signal);

  if (remoteAdapter && typeof remoteAdapter.searchFoods === 'function') {
    return remoteAdapter.searchFoods(query, options);
  }

  const index = await loadCuratedNutritionIndex();
  throwIfAborted(signal);

  const normalizedQuery = String(query || '').trim().toLowerCase();
  const tokens = normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : [];

  const filtered = [];

  for (const food of index.foods) {
    if (category && food.category !== category) continue;
    if (source && food.source !== source) continue;
    if (prepState && food.prepState !== prepState) continue;

    if (tokens.length > 0) {
      const searchable = `${food.name} ${food.rawCategory} ${food.category} ${food.prepState}`.toLowerCase();
      const matchesAll = tokens.every((token) => searchable.includes(token));
      if (!matchesAll) continue;
    }

    filtered.push({
      food,
      score: normalizedQuery ? computeSearchRelevance(food, normalizedQuery, tokens) : 0,
    });
  }

  if (normalizedQuery) {
    filtered.sort((a, b) => b.score - a.score || a.food.name.localeCompare(b.food.name));
  }

  const clampedPageSize = Math.min(
    MAX_SEARCH_PAGE_SIZE,
    Math.max(1, Number.isFinite(Number(pageSize)) ? Math.floor(Number(pageSize)) : DEFAULT_SEARCH_PAGE_SIZE)
  );
  const safePage = Math.max(1, Number.isFinite(Number(page)) ? Math.floor(Number(page)) : 1);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / clampedPageSize));
  const offset = (safePage - 1) * clampedPageSize;
  const items = filtered.slice(offset, offset + clampedPageSize).map((entry) => entry.food);

  return {
    items,
    total,
    page: safePage,
    pageSize: clampedPageSize,
    totalPages,
    query: String(query || '').trim(),
    filters: { category, source, prepState },
    sourceAttribution: index.attribution || USDA_ATTRIBUTION,
  };
}

/**
 * Retrieve a normalized USDA food by internal ID (`'usda:172421'`) or numeric FDC ID (`172421`).
 */
export async function getFoodById(idOrFdcId, options = {}) {
  const { signal } = options;
  throwIfAborted(signal);

  if (remoteAdapter && typeof remoteAdapter.getFoodById === 'function') {
    return remoteAdapter.getFoodById(idOrFdcId, options);
  }

  if (idOrFdcId === null || idOrFdcId === undefined || idOrFdcId === '') {
    return null;
  }

  const index = await loadCuratedNutritionIndex();
  throwIfAborted(signal);

  if (typeof idOrFdcId === 'number') {
    return index.byFdcId.get(idOrFdcId) || null;
  }

  const key = String(idOrFdcId).trim();
  if (index.byId.has(key)) {
    return index.byId.get(key);
  }

  const numeric = Number(key.replace(/^usda:/i, ''));
  if (Number.isInteger(numeric)) {
    return index.byFdcId.get(numeric) || null;
  }

  return null;
}

/**
 * Resolve multiple food IDs or `{ id, grams }` comparison inputs and return scaled nutrition comparisons.
 */
export async function compareFoods(foodInputs, options = {}) {
  const { signal } = options;
  throwIfAborted(signal);

  if (!Array.isArray(foodInputs) || foodInputs.length === 0) {
    return [];
  }

  const resolvedEntries = [];
  for (const input of foodInputs) {
    throwIfAborted(signal);
    const id = typeof input === 'object' && input !== null ? input.id ?? input.fdcId : input;
    const food = await getFoodById(id, { signal });
    if (!food) {
      throw new Error(`Food not found for comparison: ${String(id)}`);
    }
    const grams =
      typeof input === 'object' && input !== null && input.grams !== undefined
        ? input.grams
        : 100;
    resolvedEntries.push({ food, grams });
  }

  return compareScaledFoods(resolvedEntries);
}

export { calculateScaledNutrients };
