import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { Component as ClassesPage } from '@/pages/classes-page'
import { mockFetchOnce, renderWithProviders } from '@/test/test-utils'

jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }))

beforeEach(() => jest.clearAllMocks())
afterEach(() => jest.restoreAllMocks())

const classes = [
  { level: 'Primary 1', name: 'Class 1A', formTeacher: { name: 'Hannah Low' } },
  { level: 'Primary 4', name: 'Class 4D', formTeacher: { name: 'Wong Sze Ting' } },
  { level: 'Primary 5', name: 'Class 5E', formTeacher: { name: 'Justin Xiong' } },
]

const COLUMNS = ['#', 'Class Level', 'Class Name', 'Form Teacher']

const renderPage = () =>
  renderWithProviders(
    <Routes>
      <Route path="/classes" element={<ClassesPage />} />
      <Route path="/classes/new" element={<p>Add Class form</p>} />
    </Routes>,
    { route: '/classes' },
  )

it('shows a skeleton table with the real columns while loading', () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}))
  renderPage()

  const table = screen.getByRole('table', { name: 'Loading classes' })
  expect(table).toHaveAttribute('aria-busy', 'true')
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((th) => th.textContent),
  ).toEqual(COLUMNS)
  expect(within(table).getAllByRole('row')).toHaveLength(1)
  expect(table.querySelectorAll('tbody tr')).toHaveLength(5)
  expect(screen.getByRole('status')).toHaveTextContent('Loading classes…')
  expect(screen.getByRole('heading', { name: 'Classes' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Add Class' })).not.toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith('/api/classes', expect.anything())
})

it('renders the filled table with numbered rows and the form teacher name', async () => {
  mockFetchOnce({ data: classes })
  renderPage()

  await screen.findByRole('cell', { name: 'Class 1A' })
  const table = screen.getByRole('table', { name: 'Classes' })
  expect(screen.getByRole('status')).toHaveTextContent('3 classes')
  expect(screen.getByRole('region', { name: 'Classes' })).toHaveAttribute('tabindex', '0')
  for (const th of within(table).getAllByRole('columnheader')) {
    expect(th).toHaveAttribute('scope', 'col')
  }
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((th) => th.textContent),
  ).toEqual(COLUMNS)

  const [, ...rows] = within(table).getAllByRole('row')
  expect(
    rows.map((row) =>
      within(row)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    ),
  ).toEqual([
    ['1', 'Primary 1', 'Class 1A', 'Hannah Low'],
    ['2', 'Primary 4', 'Class 4D', 'Wong Sze Ting'],
    ['3', 'Primary 5', 'Class 5E', 'Justin Xiong'],
  ])
})

it('shows one header "+ Add Class" link to /classes/new when there are classes', async () => {
  mockFetchOnce({ data: classes })
  const user = userEvent.setup()
  renderPage()

  await screen.findByRole('cell', { name: 'Class 1A' })
  const links = screen.getAllByRole('link', { name: 'Add Class' })
  expect(links).toHaveLength(1)
  expect(links[0]).toHaveAttribute('href', '/classes/new')

  await user.click(links[0]!)
  expect(await screen.findByText('Add Class form')).toBeInTheDocument()
})

it('shows the empty state with a single centred Add button and no header button', async () => {
  mockFetchOnce({ data: [] })
  const user = userEvent.setup()
  renderPage()

  await waitFor(() =>
    expect(screen.getByRole('status')).toHaveTextContent('There are no existing classes yet.'),
  )
  expect(
    screen.getByText('There are no existing classes yet.', { selector: 'p:not([role=status])' }),
  ).toBeVisible()
  // Read once, by the status region: the visible copy is hidden from assistive tech.
  expect(
    screen.getByText('There are no existing classes yet.', { selector: 'p:not([role=status])' }),
  ).toHaveAttribute('aria-hidden', 'true')
  const links = screen.getAllByRole('link', { name: 'Add Class' })
  expect(links).toHaveLength(1)
  expect(screen.queryByRole('table')).not.toBeInTheDocument()

  await user.click(links[0]!)
  expect(await screen.findByText('Add Class form')).toBeInTheDocument()
})

it('shows the API error and refetches on Retry', async () => {
  let resolveRetry!: (res: Response) => void
  const fetchMock = mockFetchOnce({ error: 'Service unavailable' }, { status: 503 })
  fetchMock.mockReturnValueOnce(new Promise<Response>((r) => (resolveRetry = r)))
  const user = userEvent.setup()
  renderPage()

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('Could not load classes.')
  expect(alert).toHaveTextContent('Service unavailable')
  expect(screen.getByRole('link', { name: 'Add Class' })).toHaveAttribute('href', '/classes/new')

  await user.click(within(alert).getByRole('button', { name: 'Retry' }))
  const retrying = await screen.findByRole('button', { name: 'Retrying…' })
  expect(retrying).toHaveAttribute('aria-disabled', 'true')
  expect(retrying).toHaveFocus()

  resolveRetry({ ok: true, status: 200, json: async () => ({ data: classes }) } as Response)
  expect(await screen.findByRole('cell', { name: 'Class 1A' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Classes' }).closest('[tabindex="-1"]')).toHaveFocus()
})

it('keeps the table and toasts when a background refetch fails', async () => {
  mockFetchOnce({ data: classes })
  const { queryClient } = renderPage()
  await screen.findByRole('cell', { name: 'Class 1A' })

  mockFetchOnce({ error: 'Service unavailable' }, { status: 503 })
  await queryClient.invalidateQueries()

  await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Couldn't refresh classes"))
  expect(toast.error).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('cell', { name: 'Class 1A' })).toBeInTheDocument()
})
