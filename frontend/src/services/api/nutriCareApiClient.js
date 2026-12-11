/**
 * Centralized NutriCare Backend API Client.
 *
 * Design notes:
 * - Mirrors the AbortController timeout & typed-error architecture used by NutriCare's existing services.
 * - Never exposes or accepts private AI provider credentials on the frontend.
 * - GET /api/health allows a bounded retry (default 1) on transient network/timeout/5xx failures.
 * - POST /api/ai/* generation requests NEVER auto-retry to protect API quota and prevent duplicates.
 * - Never logs prompts, request bodies, credentials, or personal health details.
 */

const DEFAULT_API_BASE_URL = '/api'
const DEFAULT_HEALTH_TIMEOUT_MS = 8000
const DEFAULT_AI_TIMEOUT_MS = 35000

export class NutriCareApiError extends Error {
  constructor(
    type,
    message,
    {
      status = null,
      code = null,
      retryable = false,
      requestId = null,
      cause = null,
    } = {},
  ) {
    super(message)
    this.name = 'NutriCareApiError'
    // 'validation' | 'rate_limit' | 'auth' | 'upstream' | 'timeout' | 'network' | 'cors-suspected' | 'parse' | 'aborted' | 'http'
    this.type = type
    this.status = status
    this.code = code
    this.retryable = Boolean(retryable)
    this.requestId = requestId
    this.cause = cause
  }
}

export function resolveApiBaseUrl(overrideBaseUrl) {
  const configured =
    overrideBaseUrl ??
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ??
    DEFAULT_API_BASE_URL
  const clean = String(configured || DEFAULT_API_BASE_URL).trim()
  return clean.replace(/\/+$/, '') || DEFAULT_API_BASE_URL
}

function buildUrl(baseUrl, endpointPath) {
  const cleanPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`
  if (baseUrl.endsWith('/api') && cleanPath.startsWith('/api/')) {
    return `${baseUrl}${cleanPath.slice(4)}`
  }
  return `${baseUrl}${cleanPath}`
}

function sleepWithAbort(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new NutriCareApiError('aborted', 'Request aborted'))
      return
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    function onAbort() {
      clearTimeout(timer)
      reject(new NutriCareApiError('aborted', 'Request aborted'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

function mapHttpErrorStatus(status, parsedBody, headerRequestId) {
  const bodyCode = typeof parsedBody?.code === 'string' ? parsedBody.code : `HTTP_${status}`
  const requestId = headerRequestId || parsedBody?.request_id || null
  const serverMessage =
    typeof parsedBody?.message === 'string' && parsedBody.message.trim()
      ? parsedBody.message.trim()
      : `Backend API request failed (HTTP ${status}).`
  const retryable =
    typeof parsedBody?.retryable === 'boolean'
      ? parsedBody.retryable
      : status === 429 || status >= 500

  let type = 'http'
  if (status === 422) {
    type = 'validation'
  } else if (status === 429) {
    type = 'rate_limit'
  } else if (status === 502) {
    type = bodyCode === 'AI_UPSTREAM_AUTH_ERROR' ? 'auth' : 'upstream'
  } else if (status === 503) {
    type = 'upstream'
  } else if (status === 504) {
    type = 'timeout'
  }

  return new NutriCareApiError(type, serverMessage, {
    status,
    code: bodyCode,
    retryable,
    requestId,
  })
}

async function safeParseJson(response, requestId) {
  try {
    return await response.json()
  } catch (err) {
    throw new NutriCareApiError('parse', 'Malformed JSON response from NutriCare backend.', {
      status: response.status,
      code: 'INVALID_JSON',
      requestId,
      cause: err,
    })
  }
}

async function executeRequest({
  url,
  method,
  body = null,
  signal,
  timeoutMs,
  maxRetries = 0,
  requestId = null,
  fetchImpl = globalThis.fetch,
}) {
  if (typeof fetchImpl !== 'function') {
    throw new NutriCareApiError('network', 'Fetch API is unavailable.')
  }

  let attempt = 0
  while (true) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(new Error('TIMEOUT')), timeoutMs)
    const onOuterAbort = () => controller.abort(signal?.reason || new Error('ABORTED'))

    if (signal) {
      if (signal.aborted) {
        clearTimeout(timer)
        throw new NutriCareApiError('aborted', 'Request aborted')
      }
      signal.addEventListener('abort', onOuterAbort, { once: true })
    }

    try {
      const headers = { Accept: 'application/json' }
      if (body !== null) {
        headers['Content-Type'] = 'application/json'
      }
      if (requestId) {
        headers['X-Request-ID'] = String(requestId)
      }

      const fetchOptions = {
        method,
        headers,
        signal: controller.signal,
      }
      if (body !== null) {
        fetchOptions.body = JSON.stringify(body)
      }

      const response = await fetchImpl(url, fetchOptions)
      const headerReqId = response.headers?.get?.('x-request-id') || null

      if (!response.ok) {
        let errorPayload = null
        try {
          errorPayload = await response.json()
        } catch {
          errorPayload = null
        }

        const canRetryStatus =
          method === 'GET' && attempt < maxRetries && (response.status === 429 || response.status >= 500)
        if (canRetryStatus) {
          attempt += 1
          await sleepWithAbort(300 * attempt, signal)
          continue
        }

        throw mapHttpErrorStatus(response.status, errorPayload, headerReqId)
      }

      const parsed = await safeParseJson(response, headerReqId)
      return {
        data: parsed,
        requestId: headerReqId || parsed?.request_id || null,
      }
    } catch (err) {
      if (err instanceof NutriCareApiError) {
        throw err
      }
      if (signal?.aborted) {
        throw new NutriCareApiError('aborted', 'Request aborted', { cause: err })
      }
      if (err?.name === 'AbortError' || String(controller.signal?.reason?.message) === 'TIMEOUT') {
        if (method === 'GET' && attempt < maxRetries) {
          attempt += 1
          await sleepWithAbort(250 * attempt, signal)
          continue
        }
        throw new NutriCareApiError('timeout', 'Backend request timed out.', {
          status: 504,
          code: 'CLIENT_TIMEOUT',
          retryable: method === 'GET',
          cause: err,
        })
      }

      if (method === 'GET' && attempt < maxRetries) {
        attempt += 1
        await sleepWithAbort(300 * attempt, signal)
        continue
      }

      const msg = String(err?.message || '')
      const likelyCors = err instanceof TypeError && msg.toLowerCase().includes('failed to fetch')
      throw new NutriCareApiError(
        likelyCors ? 'cors-suspected' : 'network',
        likelyCors
          ? 'Unable to reach backend server (offline or blocked cross-origin).'
          : 'Network error communicating with NutriCare backend.',
        {
          code: likelyCors ? 'CORS_OR_OFFLINE' : 'NETWORK_ERROR',
          retryable: true,
          cause: err,
        },
      )
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onOuterAbort)
    }
  }
}

function buildTextRequestBody(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new NutriCareApiError('validation', 'Request payload must be an object.')
  }
  const sysInst = payload.systemInstruction ?? payload.system_instruction
  const maxTokens = payload.maxOutputTokens ?? payload.max_output_tokens

  const body = {
    prompt: payload.prompt ?? '',
    language: payload.language ?? 'en',
  }
  if (sysInst !== undefined && sysInst !== null) {
    body.system_instruction = sysInst
  }
  if (maxTokens !== undefined) {
    body.max_output_tokens = maxTokens
  }
  return body
}

function buildStructuredRequestBody(payload) {
  const body = buildTextRequestBody(payload)
  const schemaType = payload.schemaType ?? payload.schema_type ?? 'wellness_summary'
  return {
    ...body,
    schema_type: schemaType,
  }
}

/**
 * GET /api/health
 * Verifies backend availability and returns sanitized server metadata + requestId.
 */
export async function checkBackendHealth({
  baseUrl,
  signal,
  timeoutMs = DEFAULT_HEALTH_TIMEOUT_MS,
  maxRetries = 1,
  requestId = null,
  fetchImpl,
} = {}) {
  const resolvedBase = resolveApiBaseUrl(baseUrl)
  const { data, requestId: resRequestId } = await executeRequest({
    url: buildUrl(resolvedBase, '/api/health'),
    method: 'GET',
    signal,
    timeoutMs,
    maxRetries,
    requestId,
    fetchImpl,
  })

  if (!data || typeof data.status !== 'string') {
    throw new NutriCareApiError('parse', 'Unexpected health response format from backend.', {
      code: 'INVALID_HEALTH_PAYLOAD',
      requestId: resRequestId,
    })
  }

  return {
    ok: data.status === 'ok',
    status: data.status,
    name: data.name || 'NutriCare API',
    version: data.version || '',
    environment: data.environment || '',
    requestId: resRequestId,
  }
}

/**
 * POST /api/ai/generate
 * Calls the FastAPI text generation endpoint without automatic retries.
 */
export async function generateAiText(
  payload,
  { baseUrl, signal, timeoutMs = DEFAULT_AI_TIMEOUT_MS, requestId = null, fetchImpl } = {},
) {
  const body = buildTextRequestBody(payload)
  const resolvedBase = resolveApiBaseUrl(baseUrl)

  const { data, requestId: resRequestId } = await executeRequest({
    url: buildUrl(resolvedBase, '/api/ai/generate'),
    method: 'POST',
    body,
    signal,
    timeoutMs,
    maxRetries: 0,
    requestId,
    fetchImpl,
  })

  if (!data || typeof data.text !== 'string' || typeof data.language !== 'string') {
    throw new NutriCareApiError('parse', 'Unexpected text generation response format.', {
      code: 'INVALID_AI_PAYLOAD',
      requestId: resRequestId,
    })
  }

  return {
    text: data.text,
    language: data.language,
    requestId: resRequestId,
  }
}

/**
 * POST /api/ai/structured
 * Calls the FastAPI schema-validated structured generation endpoint without automatic retries.
 */
export async function generateAiStructured(
  payload,
  { baseUrl, signal, timeoutMs = DEFAULT_AI_TIMEOUT_MS, requestId = null, fetchImpl } = {},
) {
  const body = buildStructuredRequestBody(payload)
  const resolvedBase = resolveApiBaseUrl(baseUrl)

  const { data, requestId: resRequestId } = await executeRequest({
    url: buildUrl(resolvedBase, '/api/ai/structured'),
    method: 'POST',
    body,
    signal,
    timeoutMs,
    maxRetries: 0,
    requestId,
    fetchImpl,
  })

  if (!data || !data.data || typeof data.data !== 'object') {
    throw new NutriCareApiError('parse', 'Unexpected structured generation response format.', {
      code: 'INVALID_STRUCTURED_PAYLOAD',
      requestId: resRequestId,
    })
  }

  return {
    schemaType: data.schema_type || body.schema_type,
    language: data.language || body.language,
    data: data.data,
    requestId: resRequestId,
  }
}
