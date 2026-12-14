import { env } from '@/lib/env'

/** Error thrown for any non-2xx response. `message` is the API's `{ error }` text. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & { body?: unknown }

/**
 * Minimal typed fetch wrapper (no axios: saves ~13KB gz).
 * The API returns `{ error: string }` on failure, per the assignment spec.
 */
export async function apiRequest<T>(path: string, { body, headers, ...init }: RequestOptions = {}) {
  const res = await fetch(`${env.apiBaseUrl}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: unknown } | null
    const message =
      typeof payload?.error === 'string' ? payload.error : `Request failed (${res.status})`
    throw new ApiError(res.status, message)
  }

  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}
