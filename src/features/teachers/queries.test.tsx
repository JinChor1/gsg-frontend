import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import {
  teacherKeys,
  useAvailableTeachers,
  useCreateTeacher,
  useTeachers,
} from '@/features/teachers/queries'
import { ApiError } from '@/lib/api-client'
import { createTestQueryClient, mockFetchOnce } from '@/test/test-utils'

afterEach(() => jest.restoreAllMocks())

const hannah = {
  name: 'Hannah Low',
  subject: 'Science',
  email: 'hannah@gmail.com',
  contactNumber: '67363939',
}
const wong = {
  name: 'Wong Sze Ting',
  subject: 'Mathematics',
  email: 'wong@gmail.com',
  contactNumber: '63833637',
}

function setup() {
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const hook = renderHook(() => ({ list: useTeachers(), create: useCreateTeacher() }), { wrapper })
  return { queryClient, ...hook }
}

it('builds query keys under the shared teachers root', () => {
  expect(teacherKeys.all).toEqual(['teachers'])
  expect(teacherKeys.list()).toEqual(['teachers', 'list'])
  expect(teacherKeys.available()).toEqual(['teachers', 'available'])
})

it('fetches the available form teachers from GET /api/teachers?available=true', async () => {
  const fetchMock = mockFetchOnce({ data: [wong] })
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const { result } = renderHook(() => useAvailableTeachers(), { wrapper })

  await waitFor(() => expect(result.current.data).toEqual([wong]))
  expect(fetchMock.mock.calls[0]![0]).toBe('/api/teachers?available=true')
})

it('marks the available form teachers stale after creating a teacher', async () => {
  const { result, queryClient } = setup()
  queryClient.setQueryData(teacherKeys.available(), { data: [] })
  mockFetchOnce({ data: [] })
  mockFetchOnce(wong, { status: 201 })
  mockFetchOnce({ data: [wong] })

  await act(() => result.current.create.mutateAsync(wong))
  expect(queryClient.getQueryState(teacherKeys.available())?.isInvalidated).toBe(true)
})

it('fetches GET /api/teachers and exposes the data array', async () => {
  const fetchMock = mockFetchOnce({ data: [hannah] })
  const { result } = setup()

  await waitFor(() => expect(result.current.list.data).toEqual([hannah]))
  const [url, init] = fetchMock.mock.calls[0]!
  expect(url).toBe('/api/teachers')
  expect(init?.method).toBeUndefined()
})

it('surfaces the API error message when the list fails', async () => {
  mockFetchOnce({ error: 'Service unavailable' }, { status: 503 })
  const { result } = setup()

  await waitFor(() => expect(result.current.list.isError).toBe(true))
  expect(result.current.list.error).toEqual(new ApiError(503, 'Service unavailable'))
})

it('creates a teacher with a JSON POST and refetches the list', async () => {
  mockFetchOnce({ data: [hannah] })
  const { result } = setup()
  await waitFor(() => expect(result.current.list.data).toEqual([hannah]))

  const fetchMock = mockFetchOnce(wong, { status: 201 })
  mockFetchOnce({ data: [hannah, wong] })

  await act(() => result.current.create.mutateAsync(wong))

  const [url, init] = fetchMock.mock.calls[1]!
  expect(url).toBe('/api/teachers')
  expect(init?.method).toBe('POST')
  expect(init?.headers).toMatchObject({ 'Content-Type': 'application/json' })
  expect(JSON.parse(init?.body as string)).toEqual(wong)
  // Invalidation of teacherKeys.all refetched the active list query.
  await waitFor(() => expect(result.current.list.data).toEqual([hannah, wong]))
  expect(fetchMock).toHaveBeenCalledTimes(3)
  expect(fetchMock.mock.calls[2]![0]).toBe('/api/teachers')
})

it('does not refetch the list when creating fails', async () => {
  mockFetchOnce({ data: [hannah] })
  const { result } = setup()
  await waitFor(() => expect(result.current.list.data).toEqual([hannah]))

  const fetchMock = mockFetchOnce({ error: 'Duplicate email' }, { status: 409 })
  await act(async () => {
    await expect(result.current.create.mutateAsync(hannah)).rejects.toEqual(
      new ApiError(409, 'Duplicate email'),
    )
  })

  expect(fetchMock).toHaveBeenCalledTimes(2)
  expect(result.current.list.data).toEqual([hannah])
})

it('appends the created teacher to the cached list before the refetch lands', async () => {
  mockFetchOnce({ data: [hannah] })
  const { result, queryClient } = setup()
  await waitFor(() => expect(result.current.list.data).toEqual([hannah]))

  mockFetchOnce(wong, { status: 201 })
  // Refetch never resolves, so only the optimistic-from-response cache write can show wong.
  jest.spyOn(globalThis, 'fetch').mockReturnValueOnce(new Promise(() => {}))
  act(() => result.current.create.mutate(wong))

  await waitFor(() =>
    expect(queryClient.getQueryData(teacherKeys.list())).toEqual({ data: [hannah, wong] }),
  )
  expect(result.current.list.data).toEqual([hannah, wong])
})
