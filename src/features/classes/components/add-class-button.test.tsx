import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddClassButton } from '@/features/classes/components/add-class-button'
import { teacherKeys } from '@/features/teachers/queries'
import { createTestQueryClient, renderWithProviders } from '@/test/test-utils'

// The Add Class page chunk: count loads, and fail the first one (e.g. a network blip).
const mockLoadPage = jest.fn()
let mockFailNextLoad = true
jest.mock('@/pages/add-class-page', () => {
  mockLoadPage()
  if (mockFailNextLoad) {
    mockFailNextLoad = false
    throw new Error('Failed to fetch dynamically imported module')
  }
  return { Component: () => null }
})

const unhandled = jest.fn()
beforeAll(() => process.on('unhandledRejection', unhandled))
afterAll(() => process.off('unhandledRejection', unhandled))

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

it('links to /classes/new and swallows a failed prefetch, then loads the chunk on the next intent', async () => {
  const user = userEvent.setup()
  renderWithProviders(<AddClassButton />)
  const link = screen.getByRole('link', { name: 'Add Class' })
  expect(link).toHaveAttribute('href', '/classes/new')
  expect(mockLoadPage).not.toHaveBeenCalled()

  // First hover: the import rejects, and nothing surfaces.
  await user.hover(link)
  await waitFor(() => expect(mockLoadPage).toHaveBeenCalledTimes(1))
  await flush()
  expect(unhandled).not.toHaveBeenCalled()
  expect(link).toBeInTheDocument()

  // Next intent retries the import.
  await user.unhover(link)
  await user.hover(link)
  await waitFor(() => expect(mockLoadPage).toHaveBeenCalledTimes(2))
  await flush()
  expect(unhandled).not.toHaveBeenCalled()
})

it('prefetches the Form Teacher options on intent, once while they are fresh', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ data: [] }),
  } as Response)
  const queryClient = createTestQueryClient()
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, staleTime: 60_000 },
  })
  const user = userEvent.setup()
  renderWithProviders(<AddClassButton />, { queryClient })
  const link = screen.getByRole('link', { name: 'Add Class' })
  expect(fetchMock).not.toHaveBeenCalled()

  await user.hover(link)
  await waitFor(() =>
    expect(queryClient.getQueryData(teacherKeys.available())).toEqual({ data: [] }),
  )
  link.focus()
  await flush()
  expect(fetchMock).toHaveBeenCalledTimes(1)
  expect(fetchMock.mock.calls[0]![0]).toBe('/api/teachers?available=true')
  fetchMock.mockRestore()
})
