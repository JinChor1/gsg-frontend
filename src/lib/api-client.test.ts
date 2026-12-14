import { ApiError, apiRequest } from '@/lib/api-client'
import { mockFetchOnce } from '@/test/test-utils'

describe('apiRequest', () => {
  afterEach(() => jest.restoreAllMocks())

  it('returns parsed JSON on success', async () => {
    mockFetchOnce({ data: [] })
    await expect(apiRequest('/teachers')).resolves.toEqual({ data: [] })
  })

  it('sends JSON body with content-type header', async () => {
    const spy = mockFetchOnce({}, { status: 201 })
    await apiRequest('/teachers', { method: 'POST', body: { name: 'Mary' } })
    const [url, init] = spy.mock.calls[0]!
    expect(url).toBe('/api/teachers')
    expect(init).toMatchObject({
      body: JSON.stringify({ name: 'Mary' }),
      headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
    })
  })

  it('throws ApiError with the API error message', async () => {
    mockFetchOnce({ error: 'Email already exists' }, { status: 409 })
    await expect(apiRequest('/teachers')).rejects.toEqual(new ApiError(409, 'Email already exists'))
  })
})

describe('apiRequest edge cases', () => {
  afterEach(() => jest.restoreAllMocks())

  it('falls back to a generic message when the error body is not JSON', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 502,
      json: async () => {
        throw new SyntaxError('not json')
      },
    } as unknown as Response)
    await expect(apiRequest('/teachers')).rejects.toEqual(new ApiError(502, 'Request failed (502)'))
  })

  it('returns undefined for 204 No Content', async () => {
    mockFetchOnce(null, { status: 204 })
    await expect(apiRequest('/teachers/1', { method: 'DELETE' })).resolves.toBeUndefined()
  })
})
