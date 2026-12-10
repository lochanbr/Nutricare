/**
 * Secondary Free Source Loader: free-exercise-db (static JSON dataset).
 * Treated strictly as a labelled secondary source ('free-exercise-db');
 * falls back cleanly to bundled snapshot if network is unreachable.
 */

import { fetchWithRetry } from './wgerApi.js'

const FEDB_JSON_URL =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json'

export const FEDB_IMAGE_BASE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'

export async function fetchFedbCatalog({ signal, fetchImpl } = {}) {
  const data = await fetchWithRetry(FEDB_JSON_URL, {
    signal,
    timeoutMs: 9000,
    maxRetries: 1,
    fetchImpl,
  })
  if (!Array.isArray(data)) {
    throw new Error('Unexpected shape from free-exercise-db')
  }
  return data
}
