import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { AddTeacherForm } from '@/features/teachers/components/add-teacher-form'
import { teacherKeys } from '@/features/teachers/queries'
import { SUBJECTS } from '@/features/teachers/schema'
import { Component as TeachersPage } from '@/pages/teachers-page'
import { createTestQueryClient, mockFetchOnce, renderWithProviders } from '@/test/test-utils'

jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }))

beforeEach(() => jest.clearAllMocks())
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

function renderForm({
  withTeachersPage = false,
  queryClient = createTestQueryClient(),
  state = undefined as unknown,
} = {}) {
  const user = userEvent.setup()
  const utils = renderWithProviders(
    <Routes>
      <Route path="/teachers/new" element={<AddTeacherForm />} />
      <Route
        path="/teachers"
        element={withTeachersPage ? <TeachersPage /> : <p>Teachers list</p>}
      />
      <Route path="/classes/new" element={<p>Add Class form</p>} />
      <Route path="/elsewhere" element={<p>Elsewhere</p>} />
    </Routes>,
    { route: { pathname: '/teachers/new', state }, queryClient },
  )
  return { user, ...utils }
}

const nameInput = () => screen.getByLabelText('Name')
const subjectSelect = () => screen.getByRole('combobox', { name: 'Subject' })
const emailInput = () => screen.getByLabelText('Email Address')
const contactInput = () => screen.getByLabelText('Work Contact Number')
const submitButton = () => screen.getByRole('button', { name: 'Add Teacher' })

async function pickSubject(user: ReturnType<typeof userEvent.setup>, subject: string) {
  await user.selectOptions(subjectSelect(), subject)
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(nameInput(), ' Hannah Low ')
  await pickSubject(user, 'Science')
  await user.type(emailInput(), 'Hannah@Gmail.com')
  await user.type(contactInput(), '6736 3939')
}

describe('fields', () => {
  it('renders the Figma labels and placeholders', () => {
    renderForm()
    expect(nameInput()).toHaveAttribute('placeholder', 'Name')
    expect(screen.getByRole('textbox', { name: 'Name' })).toBe(nameInput())
    expect(subjectSelect()).toHaveValue('')
    expect(subjectSelect()).toHaveDisplayValue('Select a subject')
    expect(emailInput()).toHaveAttribute('placeholder', 'Email address')
    expect(emailInput()).toHaveAttribute('type', 'email')
    expect(contactInput()).toHaveAttribute('placeholder', 'Work contact number')
    expect(contactInput()).toHaveAttribute('type', 'tel')
    expect(submitButton()).toHaveAttribute('type', 'submit')
    expect(submitButton()).toBeEnabled()
    for (const field of [nameInput(), subjectSelect(), emailInput(), contactInput()]) {
      expect(field).toHaveAttribute('aria-required', 'true')
    }
    // Another person's details: no autofill of the admin's own data.
    for (const field of [nameInput(), emailInput(), contactInput()]) {
      expect(field).toHaveAttribute('autocomplete', 'off')
    }
  })

  it('lists a disabled placeholder then the 9 subjects in order, and shows the chosen one', async () => {
    const { user } = renderForm()
    const options = within(subjectSelect()).getAllByRole('option')
    expect(options.map((o) => o.textContent)).toEqual(['Select a subject', ...SUBJECTS])
    expect(options[0]).toBeDisabled()

    await pickSubject(user, 'Music')
    expect(subjectSelect()).toHaveValue('Music')
    expect(subjectSelect()).toHaveDisplayValue('Music')
  })

  it('links Back to the teachers list and leaves at once when nothing was entered', async () => {
    const { user } = renderForm()
    const back = screen.getByRole('link', { name: 'Back' })
    expect(back).toHaveAttribute('href', '/teachers')

    await user.click(back)
    expect(await screen.findByText('Teachers list')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('unsaved changes', () => {
  it('asks before leaving a dirty form and stays on Keep editing', async () => {
    const { user } = renderForm()
    await user.type(nameInput(), 'Hannah')
    await user.click(screen.getByRole('link', { name: 'Back' }))

    const dialog = await screen.findByRole('dialog', { name: 'Discard this teacher?' })
    const keep = within(dialog).getByRole('button', { name: 'Keep editing' })
    expect(keep).toHaveFocus()

    await user.click(keep)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.queryByText('Teachers list')).not.toBeInTheDocument()
    expect(nameInput()).toHaveValue('Hannah')
  })

  it('leaves on Discard', async () => {
    const { user } = renderForm()
    await user.type(nameInput(), 'Hannah')
    await user.click(screen.getByRole('link', { name: 'Back' }))

    const dialog = await screen.findByRole('dialog', { name: 'Discard this teacher?' })
    await user.click(within(dialog).getByRole('button', { name: 'Discard' }))
    expect(await screen.findByText('Teachers list')).toBeInTheDocument()
  })

  it('does not ask after a successful add', async () => {
    mockFetchOnce(hannah, { status: 201 })
    const { user } = renderForm()
    await fillValid(user)
    await user.click(submitButton())

    expect(await screen.findByText('Teachers list')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('validation', () => {
  it('shows all four messages on an empty submit and sends no request', async () => {
    const fetchMock = jest.spyOn(globalThis, 'fetch')
    const { user } = renderForm()
    await user.click(submitButton())

    expect(await screen.findByText('Name is required.')).toBeInTheDocument()
    expect(screen.getByText('Please select a subject.')).toBeInTheDocument()
    expect(screen.getByText('Email address is required.')).toBeInTheDocument()
    expect(screen.getByText('Work contact number is required.')).toBeInTheDocument()
    for (const field of [nameInput(), subjectSelect(), emailInput(), contactInput()]) {
      expect(field).toHaveAttribute('aria-invalid', 'true')
    }
    expect(nameInput()).toHaveAccessibleDescription('Name is required.')
    expect(subjectSelect()).toHaveAccessibleDescription('Please select a subject.')
    expect(nameInput()).toHaveFocus()
    expect(fetchMock).not.toHaveBeenCalled()
    expect(toast.success).not.toHaveBeenCalled()
  })

  it('does not show errors before submit, not even on blur', async () => {
    const { user } = renderForm()
    await user.type(emailInput(), 'teacher@gov')
    await user.tab()
    expect(screen.queryByText('This email address is invalid.')).not.toBeInTheDocument()
    expect(emailInput()).toHaveAttribute('aria-invalid', 'false')
  })

  it('does not mark per-field errors as alerts', async () => {
    const { user } = renderForm()
    await user.click(submitButton())
    await screen.findByText('Name is required.')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('validates email and contact format on submit', async () => {
    const { user } = renderForm()
    await user.type(emailInput(), 'teacher@gov')
    await user.type(contactInput(), '1234 5678')
    await user.click(submitButton())

    expect(await screen.findByText('This email address is invalid.')).toBeInTheDocument()
    expect(screen.getByText('This work contact number is invalid.')).toBeInTheDocument()
    expect(emailInput()).toHaveAccessibleDescription('This email address is invalid.')
    expect(contactInput()).toHaveAccessibleDescription('This work contact number is invalid.')
  })

  it('clears each error once the field is fixed', async () => {
    const { user } = renderForm()
    await user.click(submitButton())
    await screen.findByText('Name is required.')

    await user.type(nameInput(), 'Hannah Low')
    await waitFor(() => expect(screen.queryByText('Name is required.')).not.toBeInTheDocument())
    expect(nameInput()).toHaveAttribute('aria-invalid', 'false')
    expect(nameInput()).not.toHaveAccessibleDescription()

    await pickSubject(user, 'Art')
    await waitFor(() =>
      expect(screen.queryByText('Please select a subject.')).not.toBeInTheDocument(),
    )

    await user.type(emailInput(), 'bad@')
    expect(await screen.findByText('This email address is invalid.')).toBeInTheDocument()
    await user.type(emailInput(), 'gmail.com')
    await waitFor(() =>
      expect(screen.queryByText('This email address is invalid.')).not.toBeInTheDocument(),
    )

    await user.type(contactInput(), '6736 393')
    expect(await screen.findByText('This work contact number is invalid.')).toBeInTheDocument()
    await user.type(contactInput(), '9')
    await waitFor(() =>
      expect(screen.queryByText('This work contact number is invalid.')).not.toBeInTheDocument(),
    )
  })
})

describe('submitting', () => {
  it('posts exactly the normalised body as JSON, toasts and navigates back', async () => {
    const fetchMock = mockFetchOnce(hannah, { status: 201 })
    const { user, queryClient } = renderForm()
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries')

    await fillValid(user)
    await user.click(submitButton())

    expect(await screen.findByText('Teachers list')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toBe('/api/teachers')
    expect(init?.method).toBe('POST')
    expect(init?.headers).toMatchObject({ 'Content-Type': 'application/json' })
    expect(JSON.parse(init?.body as string)).toStrictEqual(hannah)
    expect(invalidate).toHaveBeenCalledWith({ queryKey: teacherKeys.all })
    expect(toast.success).toHaveBeenCalledWith('Teacher added')
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('shows the new teacher on the refetched list after adding', async () => {
    const teachers = [wong]
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      if (init?.method === 'POST') {
        const created = JSON.parse(init.body as string) as typeof hannah
        teachers.push(created)
        return { ok: true, status: 201, json: async () => created } as Response
      }
      return { ok: true, status: 200, json: async () => ({ data: [...teachers] }) } as Response
    })
    // Like the app client: cached data stays fresh for a minute, so only the
    // mutation's invalidation can make the list refetch.
    const queryClient = createTestQueryClient()
    queryClient.setDefaultOptions({
      queries: { ...queryClient.getDefaultOptions().queries, staleTime: 60_000 },
    })
    // The list was loaded earlier in the session.
    queryClient.setQueryData(teacherKeys.list(), { data: [wong] })
    const { user } = renderForm({ withTeachersPage: true, queryClient })

    await fillValid(user)
    await user.click(submitButton())

    expect(await screen.findByRole('heading', { name: 'Teachers' })).toBeInTheDocument()
    expect(await screen.findByRole('cell', { name: 'Hannah Low' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '6736 3939' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Wong Sze Ting' })).toBeInTheDocument()
    const getCalls = fetchMock.mock.calls.filter(([, init]) => init?.method !== 'POST')
    expect(getCalls).toHaveLength(1)
    expect(getCalls[0]![0]).toBe('/api/teachers')
  })

  it('disables the button while the request is in flight and never double-submits', async () => {
    let resolve!: (res: Response) => void
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockReturnValue(new Promise<Response>((r) => (resolve = r)))
    const { user } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    const pending = await screen.findByRole('button', { name: 'Adding…' })
    expect(pending).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('Adding teacher…')
    expect(screen.getByRole('form', { name: 'Add Teacher' })).toHaveAttribute('aria-busy', 'true')
    expect(nameInput()).toBeDisabled()
    await user.click(pending)
    await user.keyboard('{Enter}')
    expect(fetchMock).toHaveBeenCalledTimes(1)

    resolve({ ok: true, status: 201, json: async () => hannah } as Response)
    expect(await screen.findByText('Teachers list')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows a duplicate-email 409 under Email, focuses it and stays', async () => {
    mockFetchOnce(
      { error: 'A teacher with email hannah@gmail.com already exists' },
      { status: 409 },
    )
    const { user } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    expect(
      await screen.findByText('A teacher with email hannah@gmail.com already exists'),
    ).toBeInTheDocument()
    expect(emailInput()).toHaveAttribute('aria-invalid', 'true')
    expect(emailInput()).toHaveAccessibleDescription(
      'A teacher with email hannah@gmail.com already exists',
    )
    await waitFor(() => expect(emailInput()).toHaveFocus())
    expect(screen.queryByText('Teachers list')).not.toBeInTheDocument()
    expect(submitButton()).toBeEnabled()
    expect(toast.error).not.toHaveBeenCalled()
    expect(toast.success).not.toHaveBeenCalled()
  })

  it.each([
    [500, 'Database unavailable'],
    [400, 'subject must be one of the allowed subjects'],
  ])('shows a %i error as a toast and stays on the page', async (status, message) => {
    mockFetchOnce({ error: message }, { status })
    const { user } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message))
    expect(toast.success).not.toHaveBeenCalled()
    expect(screen.queryByText('Teachers list')).not.toBeInTheDocument()
    expect(submitButton()).toBeEnabled()
    // Focus comes back to the (re-enabled) button, so Enter retries.
    await waitFor(() => expect(submitButton()).toHaveFocus())
    // Input is kept so the user can retry.
    expect(nameInput()).toHaveValue(' Hannah Low ')
  })

  it('toasts a generic message for a network failure', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const { user } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Could not add the teacher. Please try again.'),
    )
    expect(screen.queryByText('Teachers list')).not.toBeInTheDocument()
  })

  it('toasts a generic message when the failure is not an Error', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValueOnce('offline')
    const { user } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Could not add the teacher. Please try again.'),
    )
  })

  it('returns to Add Class after saving when opened from its "Add a teacher" link', async () => {
    mockFetchOnce(hannah, { status: 201 })
    const { user } = renderForm({ state: { returnTo: '/classes/new' } })
    await fillValid(user)
    await user.click(submitButton())
    expect(await screen.findByText('Add Class form')).toBeInTheDocument()
  })

  it('ignores a returnTo that is not whitelisted', async () => {
    mockFetchOnce(hannah, { status: 201 })
    const { user } = renderForm({ state: { returnTo: '/elsewhere' } })
    await fillValid(user)
    await user.click(submitButton())
    expect(await screen.findByText('Teachers list')).toBeInTheDocument()
  })

  it('sends a single POST for back-to-back Enter presses', async () => {
    let resolve!: (res: Response) => void
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockReturnValue(new Promise<Response>((r) => (resolve = r)))
    const { user } = renderForm()
    await fillValid(user)
    await user.type(contactInput(), '{Enter}{Enter}')
    resolve({ ok: true, status: 201, json: async () => hannah } as Response)
    expect(await screen.findByText('Teachers list')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
