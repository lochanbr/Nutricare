import { describe, expect, it, vi } from 'vitest'
import {
  NutriCareApiError,
  checkBackendHealth,
  generateAiStructured,
  generateAiText,
} from './nutriCareApiClient'

function makeJsonResponse(body, { status = 200, requestId = 'req-mock-123' } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name) => (String(name).toLowerCase() === 'x-request-id' ? requestId : null),
    },
    json: async () => body,
  }
}

describe('nutriCareApiClient', () => {
  it('1. checks /api/health successfully and extracts X-Request-ID', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      makeJsonResponse(
        {
          status: 'ok',
          name: 'NutriCare API',
          version: '0.1.0',
          environment: 'development',
        },
        { status: 200, requestId: 'health-req-01' },
      ),
    )

    const result = await checkBackendHealth({ baseUrl: '/api', fetchImpl: fetchMock })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/health')
    expect(fetchMock.mock.calls[0][1].method).toBe('GET')
    expect(result).toEqual({
      ok: true,
      status: 'ok',
      name: 'NutriCare API',
      version: '0.1.0',
      environment: 'development',
      requestId: 'health-req-01',
    })
  })

  it('2. sends POST /api/ai/generate with exact schema payload and parses response', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      makeJsonResponse(
        {
          text: 'Hydration supports daily focus.',
          language: 'kn',
          request_id: 'gen-req-77',
        },
        { status: 200, requestId: 'gen-req-77' },
      ),
    )

    const res = await generateAiText(
      {
        prompt: 'Give a short hydration note',
        language: 'kn',
        systemInstruction: 'Keep it concise.',
        maxOutputTokens: 256,
        model: 'forbidden-client-override',
      },
      { baseUrl: '/api', requestId: 'gen-req-77', fetchImpl: fetchMock },
    )

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/ai/generate')
    expect(init.method).toBe('POST')
    expect(init.headers['X-Request-ID']).toBe('gen-req-77')
    const sentBody = JSON.parse(init.body)
    expect(sentBody).toEqual({
      prompt: 'Give a short hydration note',
      language: 'kn',
      system_instruction: 'Keep it concise.',
      max_output_tokens: 256,
    })
    expect(sentBody.model).toBeUndefined()
    expect(res).toEqual({
      text: 'Hydration supports daily focus.',
      language: 'kn',
      requestId: 'gen-req-77',
    })
  })

  it('3. sends POST /api/ai/structured with schema_type and returns validated structure', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      makeJsonResponse(
        {
          schema_type: 'wellness_summary',
          language: 'en',
          data: {
            title: 'Evening Recovery',
            summary: 'Keep a steady bedtime and hydrate well.',
            key_points: ['Steady sleep time', 'Balanced dinner'],
            disclaimer: 'Educational guidance only.',
          },
          request_id: 'struct-req-88',
        },
        { status: 200, requestId: 'struct-req-88' },
      ),
    )

    const res = await generateAiStructured(
      { prompt: 'Summarize evening habits', language: 'en' },
      { baseUrl: 'http://127.0.0.1:8000', fetchImpl: fetchMock },
    )

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('http://127.0.0.1:8000/api/ai/structured')
    expect(JSON.parse(init.body)).toEqual({
      prompt: 'Summarize evening habits',
      language: 'en',
      schema_type: 'wellness_summary',
    })
    expect(res).toEqual({
      schemaType: 'wellness_summary',
      language: 'en',
      data: {
        title: 'Evening Recovery',
        summary: 'Keep a steady bedtime and hydrate well.',
        key_points: ['Steady sleep time', 'Balanced dinner'],
        disclaimer: 'Educational guidance only.',
      },
      requestId: 'struct-req-88',
    })
  })

  it('4. maps HTTP 422, 429, 502, 503, 504 cleanly with requestId and ZERO auto-retry on POST', async () => {
    const cases = [
      {
        status: 422,
        code: 'VALIDATION_ERROR',
        retryable: false,
        expectedType: 'validation',
      },
      {
        status: 429,
        code: 'AI_RATE_LIMITED',
        retryable: true,
        expectedType: 'rate_limit',
      },
      {
        status: 502,
        code: 'AI_INVALID_RESPONSE',
        retryable: true,
        expectedType: 'upstream',
      },
      {
        status: 503,
        code: 'CONFIGURATION_ERROR',
        retryable: false,
        expectedType: 'upstream',
      },
      {
        status: 504,
        code: 'AI_TIMEOUT',
        retryable: true,
        expectedType: 'timeout',
      },
    ]

    for (const tc of cases) {
      const fetchMock = vi.fn().mockResolvedValue(
        makeJsonResponse(
          {
            code: tc.code,
            message: `Simulated ${tc.status}`,
            retryable: tc.retryable,
            request_id: `err-${tc.status}`,
          },
          { status: tc.status, requestId: `err-${tc.status}` },
        ),
      )

      let caught = null
      try {
        await generateAiText({ prompt: 'Test prompt' }, { fetchImpl: fetchMock })
      } catch (err) {
        caught = err
      }

      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(caught).toBeInstanceOf(NutriCareApiError)
      expect(caught.type).toBe(tc.expectedType)
      expect(caught.status).toBe(tc.status)
      expect(caught.code).toBe(tc.code)
      expect(caught.retryable).toBe(tc.retryable)
      expect(caught.requestId).toBe(`err-${tc.status}`)
    }
  })

  it('5. handles network failure cleanly without auto-retrying POST', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(
      generateAiStructured({ prompt: 'Hello' }, { fetchImpl: fetchMock }),
    ).rejects.toMatchObject({
      name: 'NutriCareApiError',
      type: 'cors-suspected',
      retryable: true,
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('6. handles AbortController timeout cleanly without retrying POST', async () => {
    const fetchMock = vi.fn().mockImplementation(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => {
            const abortErr = new Error('The operation was aborted')
            abortErr.name = 'AbortError'
            reject(abortErr)
          })
        }),
    )

    await expect(
      generateAiText({ prompt: 'Hello' }, { timeoutMs: 25, fetchImpl: fetchMock }),
    ).rejects.toMatchObject({
      name: 'NutriCareApiError',
      type: 'timeout',
      status: 504,
      code: 'CLIENT_TIMEOUT',
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('7. allows bounded single retry on transient GET /api/health failures', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('Temporary socket reset'))
      .mockResolvedValueOnce(
        makeJsonResponse(
          { status: 'ok', name: 'NutriCare API', version: '0.1.0', environment: 'development' },
          { status: 200, requestId: 'health-retry-ok' },
        ),
      )

    const res = await checkBackendHealth({ fetchImpl: fetchMock, maxRetries: 1 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(res.ok).toBe(true)
    expect(res.requestId).toBe('health-retry-ok')
  })
})
