import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { Component as TeachersPage } from '@/pages/teachers-page'
import { mockFetchOnce, renderWithProviders } from '@/test/test-utils'

jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }))

beforeEach(() => jest.clearAllMocks())
afterEach(() => jest.restoreAllMocks())

const teachers = [
  { name: 'Hannah Low', subject: 'Science', email: 'hannah@gmail.com', contactNumber: '67363939' },
  {
    name: 'Wong Sze Ting',
    subject: 'Mathematics',
    email: 'wong@gmail.com',
    contactNumber: '63833637',
  },
  { name: 'Ali Rahman', subject: 'Art', email: 'ali@gmail.com', contactNumber: '+6591234567' },
]

const COLUMNS = ['#', 'Name', 'Subject', 'Email', 'Work Contact']

const renderPage = () =>
  renderWithProviders(
    <Routes>
      <Route path="/teachers" element={<TeachersPage />} />
      <Route path="/teachers/new" element={<p>Add Teacher form</p>} />
    </Routes>,
    { route: '/teachers' },
  )

it('shows a skeleton table with the real columns while loading', () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}))
  renderPage()

  const table = screen.getByRole('table', { name: 'Loading teachers' })
  expect(table).toHaveAttribute('aria-busy', 'true')
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((th) => th.textContent),
  ).toEqual(COLUMNS)
  // Placeholder rows are hidden from assistive tech; a status message announces loading.
  expect(within(table).getAllByRole('row')).toHaveLength(1)
  expect(table.querySelectorAll('tbody tr')).toHaveLength(5)
  expect(screen.getByRole('status')).toHaveTextContent('Loading teachers…')
  expect(screen.getByRole('heading', { name: 'Teachers' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Add Teacher' })).not.toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith('/api/teachers', expect.anything())
})

it('renders the filled table with numbered rows and formatted contacts', async () => {
  mockFetchOnce({ data: teachers })
  renderPage()

  await screen.findByRole('cell', { name: 'Hannah Low' })
  const table = screen.getByRole('table', { name: 'Teachers' })
  expect(table).not.toHaveAttribute('aria-busy')
  expect(screen.getByRole('status')).toHaveTextContent('3 teachers')
  // Keyboard-scrollable region on narrow screens.
  expect(screen.getByRole('region', { name: 'Teachers' })).toHaveAttribute('tabindex', '0')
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
    ['1', 'Hannah Low', 'Science', 'hannah@gmail.com', '6736 3939'],
    ['2', 'Wong Sze Ting', 'Mathematics', 'wong@gmail.com', '6383 3637'],
    ['3', 'Ali Rahman', 'Art', 'ali@gmail.com', '+6591234567'],
  ])
})

it('shows one header "+ Add Teacher" link to /teachers/new when there are teachers', async () => {
  mockFetchOnce({ data: teachers })
  const user = userEvent.setup()
  renderPage()

  await screen.findByRole('cell', { name: 'Hannah Low' })
  const links = screen.getAllByRole('link', { name: 'Add Teacher' })
  expect(links).toHaveLength(1)
  expect(links[0]).toHaveAttribute('href', '/teachers/new')

  await user.click(links[0]!)
  expect(await screen.findByText('Add Teacher form')).toBeInTheDocument()
})

it('shows the empty state with a single centred Add button and no header button', async () => {
  mockFetchOnce({ data: [] })
  const user = userEvent.setup()
  renderPage()

  await waitFor(() =>
    expect(screen.getByRole('status')).toHaveTextContent('There are no existing teachers yet.'),
  )
  expect(
    screen.getByText('There are no existing teachers yet.', { selector: 'p:not([role=status])' }),
  ).toBeVisible()
  // Read once, by the status region: the visible copy is hidden from assistive tech.
  expect(
    screen.getByText('There are no existing teachers yet.', { selector: 'p:not([role=status])' }),
  ).toHaveAttribute('aria-hidden', 'true')
  const links = screen.getAllByRole('link', { name: 'Add Teacher' })
  expect(links).toHaveLength(1)
  expect(links[0]).toHaveAttribute('href', '/teachers/new')
  expect(screen.queryByRole('table')).not.toBeInTheDocument()

  await user.click(links[0]!)
  expect(await screen.findByText('Add Teacher form')).toBeInTheDocument()
})

it('shows the API error and refetches on Retry', async () => {
  let resolveRetry!: (res: Response) => void
  const fetchMock = mockFetchOnce({ error: 'Service unavailable' }, { status: 503 })
  fetchMock.mockReturnValueOnce(new Promise<Response>((r) => (resolveRetry = r)))
  const user = userEvent.setup()
  renderPage()

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('Could not load teachers.')
  expect(alert).toHaveTextContent('Service unavailable')
  // The header button stays available in the error state.
  expect(screen.getByRole('link', { name: 'Add Teacher' })).toHaveAttribute('href', '/teachers/new')

  await user.click(within(alert).getByRole('button', { name: 'Retry' }))
  // The panel stays while retrying; the button is aria-disabled (not disabled) so it keeps focus.
  const retrying = await screen.findByRole('button', { name: 'Retrying…' })
  expect(retrying).toHaveAttribute('aria-disabled', 'true')
  expect(retrying).toBeEnabled()
  expect(retrying).toHaveFocus()
  await user.click(retrying)
  expect(fetchMock).toHaveBeenCalledTimes(2)

  resolveRetry({ ok: true, status: 200, json: async () => ({ data: teachers }) } as Response)
  expect(await screen.findByRole('cell', { name: 'Hannah Low' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Add Teacher' })).toBeInTheDocument()
  // Focus moves from the removed Retry button to the content that replaced it.
  expect(screen.getByRole('region', { name: 'Teachers' }).closest('[tabindex="-1"]')).toHaveFocus()
})

it('keeps the table and toasts when a background refetch fails', async () => {
  mockFetchOnce({ data: teachers })
  const { queryClient } = renderPage()
  await screen.findByRole('cell', { name: 'Hannah Low' })

  mockFetchOnce({ error: 'Service unavailable' }, { status: 503 })
  await queryClient.invalidateQueries()

  await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Couldn't refresh teachers"))
  expect(toast.error).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('cell', { name: 'Hannah Low' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('sets the document title', async () => {
  mockFetchOnce({ data: [] })
  renderPage()
  await waitFor(() => expect(document.title).toBe('Teachers · School Portal'))
})

it('falls back to a generic message when the error body has none', async () => {
  mockFetchOnce({}, { status: 500 })
  renderPage()
  expect(await screen.findByRole('alert')).toHaveTextContent('Request failed (500)')
})
