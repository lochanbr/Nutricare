/**
 * Exercise Repository: Single read interface for UI and Workout Generator.
 * Merges NutriCare local exercises (`local:*`), warm-up/cool-downs, wger (`wger:*`),
 * and free-exercise-db (`fedb:*`) with deterministic de-duplication, caching,
 * AbortController cancellation, offline/snapshot fallback, facets, and alternative lookup.
 */

import { EXERCISES as LEGACY_LOCAL_EXERCISES } from '../../data/exercisesData.js'
import { FITNESS_IMAGES } from '../../data/fitnessImages.js'
import { CURATED_WARMUP_COOLDOWN } from '../../data/fitness/curatedWarmupCooldown.js'
import fedbSnapshot from '../../data/fitness/fedbSnapshot.json' with { type: 'json' }
import wgerSnapshot from '../../data/fitness/wgerSnapshot.json' with { type: 'json' }
import { fetchFedbCatalog } from './fedbLoader.js'
import {
  DEFAULT_CATALOG_TTL_MS,
  DEFAULT_VOCAB_TTL_MS,
  readCachedRecord,
  writeCachedRecord,
} from './fitnessCache.js'
import {
  normaliseFedbExercise,
  normaliseLegacyLocalExercise,
  normaliseWgerExercise,
} from './exerciseNormaliser.js'
import { fetchWgerExercisePage, fetchWgerVocabularies } from './wgerApi.js'

function normaliseNameForDedupe(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/dumbbells/g, 'dumbbell')
    .replace(/barbells/g, 'barbell')
    .replace(/biceps/g, 'bicep')
    .replace(/triceps/g, 'tricep')
    .replace(/squats/g, 'squat')
    .replace(/push-ups?|pushups?/g, 'pushup')
    .replace(/lunges/g, 'lunge')
    .replace(/curls/g, 'curl')
    .replace(/raises/g, 'raise')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * Merges multi-source exercise records cleanly:
 * - Preserves namespaced IDs cleanly
 * - Merges high-confidence duplicates across sources (same normalised name + overlapping primary muscle & equipment)
 * - Priority: local NutriCare content wins instructions/safety, verified visuals win over missing visuals
 */
export function mergeAndDeduplicateExercises(records) {
  const byId = new Map()
  for (const item of records) {
    if (!item || !item.id || byId.has(item.id)) continue
    byId.set(item.id, item)
  }

  const deduped = []
  const signatureMap = new Map()

  for (const record of byId.values()) {
    const normName = normaliseNameForDedupe(record.name)
    const primaryKey = [...(record.primaryMuscles || [])].sort().join(',')
    const equipKey = [...(record.equipment || [])].sort().join(',')
    const signature = `${normName}::${primaryKey}::${equipKey}`

    const existing = signatureMap.get(signature)
    if (!existing) {
      signatureMap.set(signature, record)
      deduped.push(record)
      continue
    }

    // Merge complementary assets/attributions without losing source distinctions
    const mergedSources = Array.from(new Set([...(existing.sources || [existing.source]), ...(record.sources || [record.source])]))
    const mergedImages =
      existing.rawImages?.length > 0 ? existing.rawImages : record.rawImages || []
    const mergedInstructions =
      existing.instructions?.length > 0 ? existing.instructions : record.instructions || []

    existing.sources = mergedSources
    existing.rawImages = mergedImages
    existing.instructions = mergedInstructions
    if (!existing.aliases?.includes(record.name) && record.name !== existing.name) {
      existing.aliases = [...(existing.aliases || []), record.name]
    }
  }

  return deduped
}

export function buildLocalSeedExercises() {
  const legacyNormalised = LEGACY_LOCAL_EXERCISES.map((ex) =>
    normaliseLegacyLocalExercise(ex, FITNESS_IMAGES),
  ).filter(Boolean)
  return [...CURATED_WARMUP_COOLDOWN, ...legacyNormalised]
}

export function buildSnapshotCatalog(uiLanguage = 'en') {
  const local = buildLocalSeedExercises()
  const wgerNorm = (wgerSnapshot?.results || [])
    .map((r) =>
      normaliseWgerExercise(r, {
        vocab: wgerSnapshot.vocabularies,
        uiLanguage,
        snapshotVersion: wgerSnapshot.snapshotDate,
      }),
    )
    .filter(Boolean)

  const fedbNorm = (fedbSnapshot?.results || [])
    .map((r) => normaliseFedbExercise(r, { snapshotVersion: fedbSnapshot.snapshotDate }))
    .filter(Boolean)

  return mergeAndDeduplicateExercises([...local, ...wgerNorm, ...fedbNorm])
}

/**
 * Loads exercises via graceful fallback chain:
 * fresh cache / network (wger + fedb) -> stale cache -> bundled snapshots -> local only.
 */
export async function loadExerciseCatalog({
  uiLanguage = 'en',
  signal,
  forceRefresh = false,
  fetchImpl = globalThis.fetch,
} = {}) {
  const localOnly = buildLocalSeedExercises()
  const cacheKey = `catalog:${uiLanguage}:v1`
  const vocabKey = 'wger:vocab:v1'

  if (!forceRefresh) {
    const cached = await readCachedRecord(cacheKey, DEFAULT_CATALOG_TTL_MS)
    if (cached?.fresh && Array.isArray(cached.data) && cached.data.length > 0) {
      return {
        exercises: mergeAndDeduplicateExercises([...localOnly, ...cached.data]),
        mode: 'cache',
        modeReason: 'Loaded from local IndexedDB cache (7-day TTL)',
        totalRemoteWgerCount: cached.data.filter((e) => e.source === 'wger').length,
        error: null,
      }
    }
  }

  // Try polite live wger fetch (vocab + 2 pages = 150 records) + fedb dataset if online
  try {
    let vocab = (await readCachedRecord(vocabKey, DEFAULT_VOCAB_TTL_MS))?.data
    if (!vocab) {
      vocab = await fetchWgerVocabularies({ signal, fetchImpl })
      await writeCachedRecord(vocabKey, vocab)
    }

    const [page1, page2] = await Promise.all([
      fetchWgerExercisePage({ limit: 100, offset: 0, signal, fetchImpl }),
      fetchWgerExercisePage({ limit: 100, offset: 100, signal, fetchImpl }),
    ])

    const liveWger = [...(page1?.results || []), ...(page2?.results || [])]
      .map((r) => normaliseWgerExercise(r, { vocab, uiLanguage }))
      .filter(Boolean)

    let liveFedb = []
    try {
      const fedbRaw = await fetchFedbCatalog({ signal, fetchImpl })
      liveFedb = fedbRaw.slice(0, 180).map((r) => normaliseFedbExercise(r)).filter(Boolean)
    } catch {
      liveFedb = (fedbSnapshot?.results || []).map((r) => normaliseFedbExercise(r)).filter(Boolean)
    }

    const externalCombined = [...liveWger, ...liveFedb]
    await writeCachedRecord(cacheKey, externalCombined)

    return {
      exercises: mergeAndDeduplicateExercises([...localOnly, ...externalCombined]),
      mode: 'online',
      modeReason: 'Live data synced from wger API & free-exercise-db',
      totalRemoteWgerCount: page1?.count || liveWger.length,
      error: null,
    }
  } catch (err) {
    if (err?.type === 'aborted') throw err

    // Fallback 1: stale IndexedDB cache
    const stale = await readCachedRecord(cacheKey, Number.MAX_SAFE_INTEGER)
    if (stale?.data && Array.isArray(stale.data) && stale.data.length > 0) {
      return {
        exercises: mergeAndDeduplicateExercises([...localOnly, ...stale.data]),
        mode: 'cache',
        modeReason: err?.message || 'Showing previously saved exercises (offline)',
        totalRemoteWgerCount: stale.data.length,
        error: err,
      }
    }

    // Fallback 2: bundled snapshot (wgerSnapshot + fedbSnapshot + local)
    const snapshot = buildSnapshotCatalog(uiLanguage)
    if (snapshot.length > localOnly.length) {
      return {
        exercises: snapshot,
        mode: 'snapshot',
        modeReason: err?.message || 'Using bundled exercise snapshot (offline)',
        totalRemoteWgerCount: wgerSnapshot?.totalRemoteCount || 0,
        error: err,
      }
    }

    // Fallback 3: local-only curated set
    return {
      exercises: localOnly,
      mode: 'local-only',
      modeReason: err?.message || 'Showing curated NutriCare exercises only',
      totalRemoteWgerCount: 0,
      error: err,
    }
  }
}

export function queryExercises(exercises = [], filters = {}) {
  const {
    search = '',
    category = 'all',
    muscles = [],
    equipment = [],
    difficulty = 'all',
    environment = 'all',
    source = 'all',
    verifiedVisualOnly = false,
    completeOnly = false,
    resolveVisualFn = null,
  } = filters

  const term = String(search || '').trim().toLowerCase()

  return exercises.filter((ex) => {
    if (term) {
      const hay = `${ex.name} ${(ex.aliases || []).join(' ')} ${ex.primaryMuscles.join(' ')} ${ex.rawCategory}`.toLowerCase()
      if (!hay.includes(term)) return false
    }
    if (category && category !== 'all' && ex.category !== category) return false
    if (difficulty && difficulty !== 'all' && ex.difficulty !== difficulty) return false
    if (source && source !== 'all' && !(ex.sources || [ex.source]).includes(source)) return false
    if (environment && environment !== 'all' && !ex.environment?.[environment]) return false
    if (muscles.length > 0) {
      const allMuscles = [...(ex.primaryMuscles || []), ...(ex.secondaryMuscles || [])]
      if (!muscles.some((m) => allMuscles.includes(m))) return false
    }
    if (equipment.length > 0) {
      if (!ex.equipment.some((eq) => equipment.includes(eq))) return false
    }
    if (completeOnly && (!ex.completeness?.hasDescription || !ex.completeness?.hasMuscles)) {
      return false
    }
    if (verifiedVisualOnly && resolveVisualFn) {
      const v = resolveVisualFn(ex)
      if (!v.verified || v.tier > 2) return false
    }
    return true
  })
}

export function computeExerciseFacets(exercises = []) {
  const counts = {
    categories: {},
    muscles: {},
    equipment: {},
    difficulties: {},
    sources: {},
  }
  for (const ex of exercises) {
    counts.categories[ex.category] = (counts.categories[ex.category] || 0) + 1
    counts.difficulties[ex.difficulty] = (counts.difficulties[ex.difficulty] || 0) + 1
    for (const s of ex.sources || [ex.source]) {
      counts.sources[s] = (counts.sources[s] || 0) + 1
    }
    for (const m of ex.primaryMuscles || []) {
      counts.muscles[m] = (counts.muscles[m] || 0) + 1
    }
    for (const eq of ex.equipment || []) {
      counts.equipment[eq] = (counts.equipment[eq] || 0) + 1
    }
  }
  return counts
}

export function getAlternativeExercises(targetExercise, allExercises = [], userConstraints = null) {
  if (!targetExercise) return { easier: [], harder: [], noEquipment: [], sameMuscle: [] }
  const diffRank = { beginner: 1, intermediate: 2, advanced: 3, unknown: 4 }
  const targetRank = diffRank[targetExercise.difficulty] || 2
  const primarySet = new Set(targetExercise.primaryMuscles || [])

  const candidates = allExercises.filter((ex) => {
    if (ex.id === targetExercise.id) return false
    if (userConstraints?.isCompatible && !userConstraints.isCompatible(ex)) return false
    const patternMatch =
      ex.movementPattern !== 'unknown' && ex.movementPattern === targetExercise.movementPattern
    const muscleOverlap = (ex.primaryMuscles || []).some((m) => primarySet.has(m))
    return patternMatch || muscleOverlap
  })

  return {
    easier: candidates.filter((c) => (diffRank[c.difficulty] || 4) < targetRank).slice(0, 3),
    harder: candidates.filter((c) => (diffRank[c.difficulty] || 0) > targetRank).slice(0, 3),
    noEquipment: candidates.filter((c) => c.equipment.includes('no_equipment')).slice(0, 3),
    sameMuscle: candidates.slice(0, 6),
  }
}
