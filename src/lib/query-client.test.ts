import { createQueryClient } from '@/lib/query-client'

it('uses performance-oriented query defaults', () => {
  const defaults = createQueryClient().getDefaultOptions()
  expect(defaults.queries).toMatchObject({ staleTime: 60_000, refetchOnWindowFocus: false })
  expect(defaults.mutations).toMatchObject({ retry: 0 })
})
