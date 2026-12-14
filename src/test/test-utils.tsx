import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, type RenderOptions } from '@testing-library/react'
import { useState, type ReactElement, type ReactNode } from 'react'
import { createMemoryRouter, RouterProvider, type InitialEntry } from 'react-router'

const testQueryClients = new Set<QueryClient>()

/**
 * Fresh QueryClient per test: no retries, no shared cache between tests. `gcTime: Infinity`
 * for queries *and* mutations, so no 5-minute GC timers keep finished tests' clients (and the
 * DOM they reference) alive until the file ends; `clearTestQueryClients` frees them instead.
 */
export function createTestQueryClient() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  })
  testQueryClients.add(queryClient)
  return queryClient
}

/** Empties every QueryClient created by the test that just ran (called from `setup.ts`). */
export function clearTestQueryClients() {
  for (const queryClient of testQueryClients) queryClient.clear()
  testQueryClients.clear()
}

/** `route` may carry location state: `{ pathname: '/x', state: { … } }`. */
type Options = RenderOptions & { route?: InitialEntry; queryClient?: QueryClient }

export function renderWithProviders(
  ui: ReactElement,
  { route = '/', queryClient = createTestQueryClient(), ...options }: Options = {},
) {
  // A data router (not <MemoryRouter>) so data-router APIs such as useBlocker work in tests.
  // The splat route lets the UI under test declare its own <Routes>.
  function Wrapper({ children }: { children: ReactNode }) {
    const [router] = useState(() =>
      createMemoryRouter([{ path: '*', element: children }], { initialEntries: [route] }),
    )
    return (
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    )
  }
  return { queryClient, ...render(ui, { wrapper: Wrapper, ...options }) }
}

/** Stub global fetch with a single JSON response. */
export function mockFetchOnce(body: unknown, init: { status?: number } = {}) {
  const status = init.status ?? 200
  return jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response)
}
