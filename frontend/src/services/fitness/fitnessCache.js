/**
 * Persistent IndexedDB + Session Memory Cache for NutriCare Fitness Catalogues.
 * Stores large external exercise catalogues safely in IndexedDB (never clogging localStorage)
 * with schema versioning and configurable TTL (7 days for exercises, 30 days for vocabularies).
 */

const DB_NAME = 'nutricare_fitness_cache_db'
const STORE_NAME = 'catalog_cache'
const SCHEMA_VERSION = 1

export const DEFAULT_CATALOG_TTL_MS = 7 * 24 * 60 * 60 * 1000
export const DEFAULT_VOCAB_TTL_MS = 30 * 24 * 60 * 60 * 1000

const memoryCache = new Map()

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    try {
      const req = indexedDB.open(DB_NAME, SCHEMA_VERSION)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' })
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    } catch (err) {
      reject(err)
    }
  })
}

export async function readCachedRecord(key, ttlMs = DEFAULT_CATALOG_TTL_MS) {
  const now = Date.now()
  const mem = memoryCache.get(key)
  if (mem && mem.schemaVersion === SCHEMA_VERSION && now - mem.savedAt < ttlMs) {
    return { fresh: true, stale: false, data: mem.data, savedAt: mem.savedAt }
  }

  try {
    const db = await openDb()
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const req = store.get(key)
      req.onsuccess = () => resolve(req.result || null)
      req.onerror = () => reject(req.error)
    })
    db.close?.()

    if (!record || record.schemaVersion !== SCHEMA_VERSION) return null
    const age = now - Number(record.savedAt || 0)
    return {
      fresh: age < ttlMs,
      stale: age >= ttlMs,
      data: record.data,
      savedAt: record.savedAt,
    }
  } catch {
    return null
  }
}

export async function writeCachedRecord(key, data) {
  const payload = {
    key,
    schemaVersion: SCHEMA_VERSION,
    savedAt: Date.now(),
    data,
  }
  memoryCache.set(key, payload)

  try {
    const db = await openDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      const req = store.put(payload)
      req.onsuccess = () => resolve()
      req.onerror = () => reject(req.error)
    })
    db.close?.()
  } catch {
    // Graceful fallback: memory cache remains active
  }
}

export async function clearFitnessCache() {
  memoryCache.clear()
  try {
    const db = await openDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      const req = store.clear()
      req.onsuccess = () => resolve()
      req.onerror = () => reject(req.error)
    })
    db.close?.()
  } catch {
    // Ignore storage unavailability
  }
}
