// @vitest-environment jsdom
import fs from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FITNESS_CATEGORIES, CANONICAL_EQUIPMENT, CANONICAL_MUSCLES } from '../../data/fitness/taxonomies.js'
import { GOAL_OPTIONS, EXPERIENCE_LEVELS, ENVIRONMENTS, INJURY_AREA_FLAGS } from '../../data/fitness/rulesConfig.js'
import {
  clearAllFitnessStorage,
  loadActivePlan,
  loadDetailedWorkoutLogs,
  loadFitnessPreferences,
  saveFitnessPreferences,
} from '../../utils/fitness/fitnessStorage.js'
import { fetchWithRetry, FitnessApiError } from './wgerApi.js'
import { loadExerciseCatalog } from './exerciseRepository.js'

describe('wger API Resiliency, Retry, Abort & Offline Fallback', () => {
  it('retries on 429 Honouring Retry-After and succeeds on subsequent 200', async () => {
    let calls = 0
    const mockFetch = vi.fn(async () => {
      calls += 1
      if (calls === 1) {
        return {
          ok: false,
          status: 429,
          headers: { get: () => '0' },
        }
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ results: [{ id: 1 }] }),
      }
    })

    const res = await fetchWithRetry('https://wger.de/api/v2/test', { fetchImpl: mockFetch, maxRetries: 2 })
    expect(res.results[0].id).toBe(1)
    expect(calls).toBe(2)
  })

  it('throws typed parse error on malformed JSON and cors-suspected on browser fetch TypeError', async () => {
    await expect(
      fetchWithRetry('https://wger.de/api/v2/bad', {
        maxRetries: 0,
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          json: async () => {
            throw new SyntaxError('Unexpected token')
          },
        }),
      }),
    ).rejects.toMatchObject({ type: 'parse' })

    await expect(
      fetchWithRetry('https://wger.de/api/v2/cors', {
        maxRetries: 0,
        fetchImpl: async () => {
          throw new TypeError('Failed to fetch')
        },
      }),
    ).rejects.toMatchObject({ type: 'cors-suspected' })
  })

  it('aborts cleanly via AbortController', async () => {
    const ctrl = new AbortController()
    ctrl.abort()
    await expect(
      fetchWithRetry('https://wger.de/api/v2/test', { signal: ctrl.signal, fetchImpl: async () => ({}) }),
    ).rejects.toBeInstanceOf(FitnessApiError)
  })

  it('degrades gracefully to snapshot mode when network fails', async () => {
    const res = await loadExerciseCatalog({
      uiLanguage: 'en',
      forceRefresh: true,
      fetchImpl: async () => {
        throw new TypeError('Failed to fetch')
      },
    })
    expect(['snapshot', 'cache']).toContain(res.mode)
    expect(res.exercises.length).toBeGreaterThan(30)
  })
})

describe('Versioned Storage, Corrupted JSON Safety & Legacy Migration', () => {
  beforeEach(() => {
    clearAllFitnessStorage()
  })

  it('survives corrupted localStorage payloads safely without throwing', () => {
    window.localStorage.setItem('nutricare.fitness.v1.preferences', '{broken_json')
    window.localStorage.setItem('nutricare.fitness.v1.activePlan', '{"version":999,"data":{}}')
    expect(loadFitnessPreferences({ goal: 'strength' })).toEqual({ goal: 'strength' })
    expect(loadActivePlan()).toBeNull()
  })

  it('migrates legacy workoutHistory summaries non-destructively', () => {
    const legacy = [
      { id: 'old-1', title: 'Upper Body', completedAt: '2026-12-01T10:00:00Z', durationMinutes: 30, completionPct: 100 },
    ]
    const migrated = loadDetailedWorkoutLogs(legacy)
    expect(migrated.length).toBe(1)
    expect(migrated[0].migratedFromLegacy).toBe(true)
    expect(migrated[0].durationMinutes).toBe(30)
    saveFitnessPreferences({ goal: 'muscle' })
    expect(loadFitnessPreferences(null)).toEqual({ goal: 'muscle' })
  })
})

describe('Dynamic Taxonomy i18n Key Parity Across All 6 Languages', () => {
  it('covers goals, levels, environments, equipment, muscles, injuries, weekdays, and categories', () => {
    const requiredDynamicGroups = [
      ...GOAL_OPTIONS.map((k) => ['goals', k]),
      ...EXPERIENCE_LEVELS.map((k) => ['levels', k]),
      ...ENVIRONMENTS.map((k) => ['environments', k]),
      ...CANONICAL_EQUIPMENT.map((k) => ['equipment', k]),
      ...Object.keys(CANONICAL_MUSCLES).map((k) => ['muscles', k]),
      ...INJURY_AREA_FLAGS.map((k) => ['injuries', k]),
      ...['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((k) => ['weekdays', k]),
      ...['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((k) => ['weekdaysShort', k]),
      ...FITNESS_CATEGORIES.map((c) => [
        'categories',
        {
          all: 'all',
          full_body: 'fullBody',
          upper_body: 'upperBody',
          lower_body: 'lowerBody',
          core: 'core',
          cardio: 'cardio',
          mobility: 'mobility',
          flexibility: 'flexibility',
          recovery: 'recovery',
        }[c],
      ]),
    ]

    for (const lang of ['en', 'kn', 'hi', 'ta', 'te', 'ml']) {
      const bundle = JSON.parse(fs.readFileSync(`src/i18n/locales/${lang}/fitness.json`, 'utf8'))
      for (const [group, key] of requiredDynamicGroups) {
        expect(bundle[group]?.[key], `Missing ${group}.${key} in ${lang}/fitness.json`).toBeTruthy()
      }
    }
  })
})
