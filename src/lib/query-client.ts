import { QueryClient } from '@tanstack/react-query'

/**
 * Shared QueryClient. Defaults are tuned for an admin dashboard where data
 * changes only through this UI: cache aggressively, avoid refetch storms.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
      mutations: { retry: 0 },
    },
  })
}
