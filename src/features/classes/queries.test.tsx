import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { classKeys, useClasses, useCreateClass } from '@/features/classes/queries'
import { teacherKeys, useAvailableTeachers } from '@/features/teachers/queries'
import { ApiError } from '@/lib/api-client'
import { createTestQueryClient, mockFetchOnce } from '@/test/test-utils'

afterEach(() => jest.restoreAllMocks())

const class1A = { level: 'Primary 1', name: 'Class 1A', formTeacher: { name: 'Mary' } }
const class2B = { level: 'Primary 2', name: 'Class 2B', formTeacher: { name: 'Ken' } }
const input2B = { level: 'Primary 2', name: 'Class 2B', teacherEmail: 'ken@gmail.com' }

function setup() {
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const hook = renderHook(() => ({ list: useClasses(), create: useCreateClass() }), { wrapper })
  return { queryClient, ...hook }
}

it('builds query keys under the shared classes root', () => {
  expect(classKeys.all).toEqual(['classes'])
  expect(classKeys.list()).toEqual(['classes', 'list'])
})

it('fetches GET /api/classes and exposes the data array', async () => {
  const fetchMock = mockFetchOnce({ data: [class1A] })
  const { result } = setup()

  await waitFor(() => expect(result.current.list.data).toEqual([class1A]))
  expect(fetchMock.mock.calls[0]![0]).toBe('/api/classes')
})

it('creates a class with a JSON POST, refetches the list and invalidates teachers', async () => {
  mockFetchOnce({ data: [class1A] })
  const { result, queryClient } = setup()
  await waitFor(() => expect(result.current.list.data).toEqual([class1A]))
  queryClient.setQueryData(teacherKeys.available(), { data: [] })

  const fetchMock = mockFetchOnce(class2B, { status: 201 })
  mockFetchOnce({ data: [class1A, class2B] })
  await act(() => result.current.create.mutateAsync(input2B))

  const [url, init] = fetchMock.mock.calls[1]!
  expect(url).toBe('/api/classes')
  expect(init?.method).toBe('POST')
  expect(JSON.parse(init?.body as string)).toEqual(input2B)
  await waitFor(() => expect(result.current.list.data).toEqual([class1A, class2B]))
  expect(queryClient.getQueryState(teacherKeys.available())?.isInvalidated).toBe(true)
})

it('appends the created class to the cached list before the refetch lands', async () => {
  mockFetchOnce({ data: [class1A] })
  const { result, queryClient } = setup()
  await waitFor(() => expect(result.current.list.data).toEqual([class1A]))

  mockFetchOnce(class2B, { status: 201 })
  jest.spyOn(globalThis, 'fetch').mockReturnValueOnce(new Promise(() => {}))
  act(() => result.current.create.mutate(input2B))

  await waitFor(() =>
    expect(queryClient.getQueryData(classKeys.list())).toEqual({ data: [class1A, class2B] }),
  )
})

it('does not touch the cache when creating fails', async () => {
  mockFetchOnce({ data: [class1A] })
  const { result } = setup()
  await waitFor(() => expect(result.current.list.data).toEqual([class1A]))

  const fetchMock = mockFetchOnce(
    { error: 'Class Class 2B in Primary 2 already exists' },
    {
      status: 409,
    },
  )
  await act(async () => {
    await expect(result.current.create.mutateAsync(input2B)).rejects.toEqual(
      new ApiError(409, 'Class Class 2B in Primary 2 already exists'),
    )
  })
  expect(fetchMock).toHaveBeenCalledTimes(2)
  expect(result.current.list.data).toEqual([class1A])
})

it('removes the chosen teacher from the cached options and leaves the teachers list alone', async () => {
  mockFetchOnce({ data: [class1A] })
  const { result, queryClient } = setup()
  await waitFor(() => expect(result.current.list.data).toEqual([class1A]))
  const ken = { name: 'Ken', email: 'Ken@Gmail.com', subject: 'Art', contactNumber: '67363939' }
  const amy = { name: 'Amy', email: 'amy@gmail.com', subject: 'Art', contactNumber: '67363938' }
  queryClient.setQueryData(teacherKeys.available(), { data: [ken, amy] })
  queryClient.setQueryData(teacherKeys.list(), { data: [ken, amy] })

  const fetchMock = mockFetchOnce(class2B, { status: 201 })
  mockFetchOnce({ data: [class1A, class2B] })
  await act(() => result.current.create.mutateAsync(input2B))

  // Matched case-insensitively; marked stale but not refetched (no observer needs it now).
  expect(queryClient.getQueryData(teacherKeys.available())).toEqual({ data: [amy] })
  expect(queryClient.getQueryState(teacherKeys.available())?.isInvalidated).toBe(true)
  expect(queryClient.getQueryState(teacherKeys.list())?.isInvalidated).toBe(false)
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    '/api/classes',
    '/api/classes',
    '/api/classes',
  ])
})

it('does not wait for an active available-teachers observer to refetch', async () => {
  const queryClient = createTestQueryClient()
  queryClient.setQueryData(classKeys.list(), { data: [class1A] })
  queryClient.setQueryData(teacherKeys.available(), { data: [] })
  // Only the classes list answers; any teacher request would hang forever.
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
    if (init?.method === 'POST')
      return { ok: true, status: 201, json: async () => class2B } as Response
    if (url === '/api/classes') {
      return { ok: true, status: 200, json: async () => ({ data: [class1A, class2B] }) } as Response
    }
    return new Promise<Response>(() => {})
  })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const { result } = renderHook(
    () => ({ available: useAvailableTeachers(), create: useCreateClass() }),
    { wrapper },
  )

  // Resolves although an observer of the available teachers is mounted and its request hangs.
  await act(() => result.current.create.mutateAsync(input2B))
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/classes',
    expect.objectContaining({ method: 'POST' }),
  )
})
