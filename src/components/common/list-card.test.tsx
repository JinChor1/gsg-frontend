import { useQuery } from '@tanstack/react-query'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { ListCard } from '@/components/common/list-card'
import { createTestQueryClient, renderWithProviders } from '@/test/test-utils'

jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }))

beforeEach(() => jest.clearAllMocks())

type Thing = { name: string }

function Harness({ queryFn }: { queryFn: () => Promise<Thing[]> }) {
  const query = useQuery({ queryKey: ['things'], queryFn })
  return (
    <ListCard
      query={query}
      noun="things"
      emptyText="There are no things yet."
      emptyAction={<button type="button">Add Thing</button>}
      skeleton={<p>Skeleton</p>}
    >
      {(items) => (
        <ul aria-label="Things">
          {items.map((item) => (
            <li key={item.name}>{item.name}</li>
          ))}
        </ul>
      )}
    </ListCard>
  )
}

/** A queryFn whose calls resolve/reject from the test. */
function deferredQueryFn() {
  const calls: Array<{ resolve: (v: Thing[]) => void; reject: (e: Error) => void }> = []
  const queryFn = jest.fn(
    () => new Promise<Thing[]>((resolve, reject) => calls.push({ resolve, reject })),
  )
  return { queryFn, calls }
}

function renderCard(queryFn: () => Promise<Thing[]>) {
  const user = userEvent.setup()
  const queryClient = createTestQueryClient()
  renderWithProviders(<Harness queryFn={queryFn} />, { queryClient })
  return { user, queryClient }
}

it('shows the skeleton and announces loading', () => {
  renderCard(() => new Promise(() => {}))
  expect(screen.getByText('Skeleton')).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('Loading things…')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('renders the items and announces the count', async () => {
  renderCard(async () => [{ name: 'One' }, { name: 'Two' }])
  const list = await screen.findByRole('list', { name: 'Things' })
  expect(
    within(list)
      .getAllByRole('listitem')
      .map((li) => li.textContent),
  ).toEqual(['One', 'Two'])
  expect(screen.getByRole('status')).toHaveTextContent('2 things')
  expect(screen.queryByText('Skeleton')).not.toBeInTheDocument()
})

it('shows the empty text and the single empty action', async () => {
  renderCard(async () => [])
  expect(
    await screen.findByText('There are no things yet.', { selector: 'p:not([role=status])' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('There are no things yet.')
  expect(screen.getAllByRole('button')).toHaveLength(1)
  expect(screen.getByRole('button', { name: 'Add Thing' })).toBeInTheDocument()
  expect(screen.queryByRole('list')).not.toBeInTheDocument()
})

it('shows the error with Retry, ignores repeat clicks while retrying, and focuses the content after', async () => {
  const { queryFn, calls } = deferredQueryFn()
  const { user } = renderCard(queryFn)
  calls[0]!.reject(new Error('Service unavailable'))

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('Could not load things.')
  expect(alert).toHaveTextContent('Service unavailable')
  expect(screen.getByRole('status')).toBeEmptyDOMElement()

  await user.click(within(alert).getByRole('button', { name: 'Retry' }))
  const retrying = await screen.findByRole('button', { name: 'Retrying…' })
  expect(retrying).toHaveAttribute('aria-disabled', 'true')
  expect(retrying).toHaveFocus()
  // Still shows the error panel (not the skeleton) while the retry is in flight.
  expect(screen.getByRole('alert')).toBeInTheDocument()
  await user.click(retrying)
  expect(queryFn).toHaveBeenCalledTimes(2)

  calls[1]!.resolve([{ name: 'One' }])
  const list = await screen.findByRole('list', { name: 'Things' })
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  await waitFor(() => expect(list.parentElement).toHaveFocus())
  expect(list.parentElement).toHaveAttribute('tabindex', '-1')
  expect(toast.error).not.toHaveBeenCalled()
})

it('returns to the error panel when the retry fails too', async () => {
  const { queryFn, calls } = deferredQueryFn()
  const { user } = renderCard(queryFn)
  calls[0]!.reject(new Error('Service unavailable'))
  await user.click(await screen.findByRole('button', { name: 'Retry' }))

  calls[1]!.reject(new Error('Still down'))
  expect(await screen.findByRole('button', { name: 'Retry' })).toBeInTheDocument()
  expect(screen.getByRole('alert')).toHaveTextContent('Still down')
  expect(toast.error).not.toHaveBeenCalled()
})

it('keeps the list and toasts once when a background refetch fails', async () => {
  const { queryFn, calls } = deferredQueryFn()
  const { queryClient } = renderCard(queryFn)
  calls[0]!.resolve([{ name: 'One' }])
  await screen.findByRole('list', { name: 'Things' })

  void queryClient.refetchQueries({ queryKey: ['things'] })
  await waitFor(() => expect(calls).toHaveLength(2))
  calls[1]!.reject(new Error('Service unavailable'))

  await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Couldn't refresh things"))
  expect(toast.error).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('list', { name: 'Things' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()

  // A second failed refresh toasts again.
  void queryClient.refetchQueries({ queryKey: ['things'] })
  await waitFor(() => expect(calls).toHaveLength(3))
  calls[2]!.reject(new Error('Service unavailable'))
  await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(2))
})
