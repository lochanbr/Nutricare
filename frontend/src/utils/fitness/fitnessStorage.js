/**
 * Versioned Local Persistence & Migration Helper for NutriCare Fitness (`nutricare.fitness.v1.*`).
 * Never overwrites or breaks GlobalUserContext `workoutHistory` summary records;
 * instead reads/writes rich Fitness state separately while syncing compact summaries to `/dashboard`.
 */

export const FITNESS_STORAGE_KEYS = {
  preferences: 'nutricare.fitness.v1.preferences',
  activePlan: 'nutricare.fitness.v1.activePlan',
  detailedLogs: 'nutricare.fitness.v1.logs',
  sessionDraft: 'nutricare.fitness.v1.sessionDraft',
  safetyAck: 'nutricare.fitness.v1.safetyAck',
}

const STORAGE_SCHEMA_VERSION = 1

function safeRead(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.version !== STORAGE_SCHEMA_VERSION) return fallback
    return parsed.data ?? fallback
  } catch {
    return fallback
  }
}

function safeWrite(key, data) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(
      key,
      JSON.stringify({
        version: STORAGE_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
        data,
      }),
    )
  } catch {
    // Handle storage quota / private browsing errors gracefully
  }
}

function safeRemove(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.removeItem(key)
  } catch {
    // Ignore storage removal errors
  }
}

export function loadFitnessPreferences(defaultValue) {
  return safeRead(FITNESS_STORAGE_KEYS.preferences, defaultValue)
}

export function saveFitnessPreferences(prefs) {
  safeWrite(FITNESS_STORAGE_KEYS.preferences, prefs)
}

export function loadActivePlan() {
  return safeRead(FITNESS_STORAGE_KEYS.activePlan, null)
}

export function saveActivePlan(plan) {
  if (!plan) {
    safeRemove(FITNESS_STORAGE_KEYS.activePlan)
    return
  }
  safeWrite(FITNESS_STORAGE_KEYS.activePlan, plan)
}

export function loadDetailedWorkoutLogs(legacyWorkoutHistory = []) {
  const existing = safeRead(FITNESS_STORAGE_KEYS.detailedLogs, null)
  if (Array.isArray(existing)) return existing

  // Non-destructive one-time read-migration of legacy summary logs from GlobalUserContext
  if (Array.isArray(legacyWorkoutHistory) && legacyWorkoutHistory.length > 0) {
    return legacyWorkoutHistory.map((item) => ({
      ...item,
      migratedFromLegacy: true,
      partial: Number(item.completionPct || 100) < 100,
      setLogs: [],
    }))
  }
  return []
}

export function saveDetailedWorkoutLogs(logs) {
  safeWrite(FITNESS_STORAGE_KEYS.detailedLogs, (logs || []).slice(0, 100))
}

export function loadSessionDraft() {
  return safeRead(FITNESS_STORAGE_KEYS.sessionDraft, null)
}

export function saveSessionDraft(draft) {
  if (!draft) {
    safeRemove(FITNESS_STORAGE_KEYS.sessionDraft)
    return
  }
  safeWrite(FITNESS_STORAGE_KEYS.sessionDraft, draft)
}

export function loadSafetyAcknowledgement() {
  return Boolean(safeRead(FITNESS_STORAGE_KEYS.safetyAck, false))
}

export function saveSafetyAcknowledgement(accepted) {
  safeWrite(FITNESS_STORAGE_KEYS.safetyAck, Boolean(accepted))
}

export function clearAllFitnessStorage() {
  Object.values(FITNESS_STORAGE_KEYS).forEach(safeRemove)
}

export function exportFitnessDataJson({ preferences, activePlan, logs }) {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      schemaVersion: STORAGE_SCHEMA_VERSION,
      preferences,
      activePlan,
      logs,
    },
    null,
    2,
  )
}
