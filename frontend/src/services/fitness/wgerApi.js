/**
 * Thin wger API v2 Service Layer (read-only public endpoints, zero auth).
 * Implements AbortController cancellation, timeouts, exponential backoff + jitter
 * on idempotent GETs (network/5xx/429 only, honouring Retry-After), and typed error objects.
 */

const WGER_BASE = 'https://wger.de/api/v2'

export class FitnessApiError extends Error {
  constructor(type, message, { status = null, retryAfterSeconds = null, cause = null } = {}) {
    super(message)
    this.name = 'FitnessApiError'
    this.type = type // 'network' | 'timeout' | 'http' | 'parse' | 'cors-suspected' | 'aborted'
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
    this.cause = cause
  }
}

function parseRetryAfter(headerVal) {
  if (!headerVal) return null
  const num = Number(headerVal)
  if (Number.isFinite(num) && num >= 0) return num
  const dateMs = Date.parse(headerVal)
  if (Number.isFinite(dateMs)) {
    return Math.max(0, Math.ceil((dateMs - Date.now()) / 1000))
  }
  return null
}

function sleepWithAbort(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new FitnessApiError('aborted', 'Request aborted'))
      return
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    function onAbort() {
      clearTimeout(timer)
      reject(new FitnessApiError('aborted', 'Request aborted'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

export async function fetchWithRetry(
  url,
  { signal, timeoutMs = 8000, maxRetries = 2, fetchImpl = globalThis.fetch } = {},
) {
  if (typeof fetchImpl !== 'function') {
    throw new FitnessApiError('network', 'Fetch API unavailable')
  }

  let attempt = 0
  while (true) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(new Error('TIMEOUT')), timeoutMs)
    const onOuterAbort = () => controller.abort(signal?.reason || new Error('ABORTED'))
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timer)
        throw new FitnessApiError('aborted', 'Request aborted')
      }
      signal.addEventListener('abort', onOuterAbort, { once: true })
    }

    try {
      const response = await fetchImpl(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })

      if (response.status === 429 || response.status >= 500) {
        const retryAfter = parseRetryAfter(response.headers?.get?.('retry-after'))
        if (attempt < maxRetries) {
          attempt += 1
          const baseDelay = retryAfter != null ? retryAfter * 1000 : 400 * 2 ** (attempt - 1)
          const jitter = Math.floor(Math.random() * 180)
          await sleepWithAbort(Math.min(baseDelay + jitter, 10000), signal)
          continue
        }
        throw new FitnessApiError('http', `wger API HTTP ${response.status}`, {
          status: response.status,
          retryAfterSeconds: retryAfter,
        })
      }

      if (!response.ok) {
        throw new FitnessApiError('http', `wger API HTTP ${response.status}`, {
          status: response.status,
        })
      }

      try {
        return await response.json()
      } catch (parseErr) {
        throw new FitnessApiError('parse', 'Malformed JSON from wger API', { cause: parseErr })
      }
    } catch (err) {
      if (err instanceof FitnessApiError) {
        if (err.type === 'http' || err.type === 'parse' || err.type === 'aborted') {
          throw err
        }
      }

      if (signal?.aborted) {
        throw new FitnessApiError('aborted', 'Request aborted', { cause: err })
      }

      if (err?.name === 'AbortError' || String(controller.signal?.reason?.message) === 'TIMEOUT') {
        if (attempt < maxRetries) {
          attempt += 1
          await sleepWithAbort(350 * attempt, signal)
          continue
        }
        throw new FitnessApiError('timeout', 'Request timed out contacting wger', { cause: err })
      }

      // Network / likely CORS failure in browser TypeError
      if (attempt < maxRetries) {
        attempt += 1
        await sleepWithAbort(400 * attempt, signal)
        continue
      }
      const msg = String(err?.message || '')
      const likelyCors = err instanceof TypeError && msg.toLowerCase().includes('failed to fetch')
      throw new FitnessApiError(
        likelyCors ? 'cors-suspected' : 'network',
        likelyCors
          ? 'Browser request blocked or offline (CORS/network)'
          : 'Network error contacting wger',
        { cause: err },
      )
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onOuterAbort)
    }
  }
}

export async function fetchWgerVocabularies({ signal, fetchImpl } = {}) {
  const [languages, muscles, equipment, categories, licenses] = await Promise.all([
    fetchWithRetry(`${WGER_BASE}/language/?limit=100`, { signal, fetchImpl }),
    fetchWithRetry(`${WGER_BASE}/muscle/?limit=100`, { signal, fetchImpl }),
    fetchWithRetry(`${WGER_BASE}/equipment/?limit=100`, { signal, fetchImpl }),
    fetchWithRetry(`${WGER_BASE}/exercisecategory/?limit=100`, { signal, fetchImpl }),
    fetchWithRetry(`${WGER_BASE}/license/?limit=50`, { signal, fetchImpl }),
  ])

  return {
    languages: languages?.results || [],
    muscles: muscles?.results || [],
    equipment: equipment?.results || [],
    categories: categories?.results || [],
    licenses: licenses?.results || [],
  }
}

export async function fetchWgerExercisePage({ limit = 50, offset = 0, signal, fetchImpl } = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  })
  return fetchWithRetry(`${WGER_BASE}/exerciseinfo/?${params.toString()}`, {
    signal,
    fetchImpl,
  })
}
