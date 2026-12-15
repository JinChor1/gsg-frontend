import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { RouterProvider } from 'react-router'
import { createAppRouter } from '@/app/router'
import { classKeys } from '@/features/classes/queries'
import { teacherKeys } from '@/features/teachers/queries'
import { createTestQueryClient } from '@/test/test-utils'

const json = (body: unknown, status = 200) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response

let router: ReturnType<typeof createAppRouter> | undefined
let afterRender: Array<() => void> = []

afterEach(() => {
  for (const check of afterRender) check()
  afterRender = []
  router?.dispose()
  router = undefined
  jest.restoreAllMocks()
  window.history.replaceState(null, '', '/')
})

/** Creates the app router at `path`: loaders start here, before anything renders. */
function startAt(path: string) {
  window.history.replaceState(null, '', path)
  const queryClient = createTestQueryClient()
  // As in the app's client (`@/lib/query-client`): fresh prefetched data isn't refetched on mount.
  queryClient.setDefaultOptions({
    ...queryClient.getDefaultOptions(),
    queries: { ...queryClient.getDefaultOptions().queries, staleTime: 60_000 },
  })
  router = createAppRouter(queryClient)
  return { queryClient, router }
}

function renderApp({ queryClient, router }: ReturnType<typeof startAt>) {
  const warn = jest.spyOn(console, 'warn')
  afterRender.push(() =>
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('HydrateFallback')),
  )
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

const urls = (fetchMock: jest.SpyInstance) => fetchMock.mock.calls.map(([url]) => url as string)

it('/classes prefetches the classes list as the route starts, then renders it from that request', async () => {
  const fetchMock = jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(
      json({ data: [{ level: 'Primary 1', name: 'Class 1A', formTeacher: { name: 'Mary' } }] }),
    )
  const app = startAt('/classes')

  // Before the page chunk has loaded or rendered: no fetch-after-render waterfall.
  expect(urls(fetchMock)).toEqual(['/api/classes'])

  renderApp(app)
  expect(await screen.findByRole('cell', { name: 'Class 1A' })).toBeInTheDocument()
  expect(urls(fetchMock)).toEqual(['/api/classes'])
  expect(app.queryClient.getQueryData(classKeys.list())).toBeDefined()
})

it('/classes/new prefetches only the available teachers, in parallel with the form chunk', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
    json({
      data: [
        { name: 'Mary', email: 'mary@gmail.com', subject: 'Science', contactNumber: '67363939' },
      ],
    }),
  )
  const app = startAt('/classes/new')
  expect(urls(fetchMock)).toEqual(['/api/teachers?available=true'])

  renderApp(app)
  expect(await screen.findByRole('option', { name: 'Mary' })).toBeInTheDocument()
  expect(urls(fetchMock)).toEqual(['/api/teachers?available=true'])
  expect(app.queryClient.getQueryData(teacherKeys.available())).toBeDefined()
})

it('/teachers prefetches the teachers list', () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}))
  startAt('/teachers')
  expect(urls(fetchMock)).toEqual(['/api/teachers'])
})

it('a failing /classes prefetch still renders the page, which shows its own error state', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(json({ error: 'Service unavailable' }, 503))
  renderApp(startAt('/classes'))

  expect(await screen.findByRole('heading', { name: 'Classes' })).toBeInTheDocument()
  expect(await screen.findByText('Could not load classes.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
})

it('a failing /classes/new prefetch still renders the form with the options Retry', async () => {
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))
  renderApp(startAt('/classes/new'))

  expect(await screen.findByRole('heading', { name: 'Add Class' })).toBeInTheDocument()
  expect(await screen.findByText('Could not load teachers.')).toBeInTheDocument()
  expect(screen.getByRole('combobox', { name: 'Form Teacher' })).toBeDisabled()
})
