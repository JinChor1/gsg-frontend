import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { AddClassForm } from '@/features/classes/components/add-class-form'
import { classKeys } from '@/features/classes/queries'
import { CLASS_LEVELS } from '@/features/classes/schema'
import { AddTeacherForm } from '@/features/teachers/components/add-teacher-form'
import { teacherKeys } from '@/features/teachers/queries'
import type { Teacher } from '@/features/teachers/schema'
import { Component as ClassesPage } from '@/pages/classes-page'
import { createTestQueryClient, renderWithProviders } from '@/test/test-utils'

jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }))

beforeEach(() => jest.clearAllMocks())
afterEach(() => jest.restoreAllMocks())

const teacher = (name: string, email: string): Teacher => ({
  name,
  email,
  subject: 'Science',
  contactNumber: '67363939',
})
const mary = teacher('Mary', 'mary@gmail.com')
const ken = teacher('Ken', 'ken@gmail.com')
const class1A = { level: 'Primary 1', name: 'Class 1A', formTeacher: { name: 'Mary' } }

const json = (body: unknown, status = 200) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response

type Api = {
  /** GET /api/teachers?available=true responses, in order (the last one repeats). */
  available?: Array<Teacher[] | Promise<Response> | Response>
  /** POST /api/classes response. */
  post?: Response | Promise<Response> | Error
  classes?: unknown[]
}

/** Routes the stubbed fetch by URL and method. */
function mockApi({ available = [[mary, ken]], post, classes = [] }: Api = {}) {
  let availableCalls = 0
  return jest.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
    if (url === '/api/teachers?available=true') {
      const next = available[Math.min(availableCalls++, available.length - 1)]!
      return Array.isArray(next) ? json({ data: next }) : next
    }
    if (url === '/api/classes' && init?.method === 'POST') {
      if (post instanceof Error) throw post
      return post ?? json(class1A, 201)
    }
    if (url === '/api/classes') return json({ data: classes })
    throw new Error(`Unexpected request ${String(url)}`)
  })
}

function renderForm({ withClassesPage = false, queryClient = createTestQueryClient() } = {}) {
  const user = userEvent.setup()
  const utils = renderWithProviders(
    <Routes>
      <Route path="/classes/new" element={<AddClassForm />} />
      <Route path="/classes" element={withClassesPage ? <ClassesPage /> : <p>Classes list</p>} />
      <Route path="/teachers/new" element={<p>Add Teacher form</p>} />
    </Routes>,
    { route: '/classes/new', queryClient },
  )
  return { user, ...utils }
}

const levelSelect = () => screen.getByRole('combobox', { name: 'Class Level' })
const nameInput = () => screen.getByRole('textbox', { name: 'Class Name' })
const teacherSelect = () => screen.getByRole('combobox', { name: 'Form Teacher' })
const submitButton = () => screen.getByRole('button', { name: 'Add Class' })
const optionLabels = (select: HTMLElement) =>
  within(select)
    .getAllByRole('option')
    .map((o) => o.textContent)

async function waitForTeachers() {
  await waitFor(() => expect(teacherSelect()).toBeEnabled())
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await waitForTeachers()
  await user.selectOptions(levelSelect(), 'Primary 1')
  await user.type(nameInput(), ' Class 1A ')
  await user.selectOptions(teacherSelect(), 'mary@gmail.com')
}

describe('fields', () => {
  it('renders the Figma labels, placeholders and options', async () => {
    const fetchMock = mockApi()
    renderForm()
    await waitForTeachers()

    // Only teachers who are not yet a form teacher are offered.
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/api/teachers?available=true'])

    expect(levelSelect()).toHaveValue('')
    expect(levelSelect()).toHaveDisplayValue('Select a level')
    expect(optionLabels(levelSelect())).toEqual(['Select a level', ...CLASS_LEVELS])
    expect(within(levelSelect()).getAllByRole('option')[0]).toBeDisabled()
    expect(nameInput()).toHaveAttribute('placeholder', 'Class Name')
    expect(nameInput()).toHaveAttribute('autocomplete', 'off')
    expect(teacherSelect()).toHaveValue('')
    expect(teacherSelect()).toHaveDisplayValue('Assign a form teacher')
    expect(optionLabels(teacherSelect())).toEqual(['Assign a form teacher', 'Mary', 'Ken'])
    expect(within(teacherSelect()).getByRole('option', { name: 'Ken' })).toHaveValue(
      'ken@gmail.com',
    )
    for (const field of [levelSelect(), nameInput(), teacherSelect()]) {
      expect(field).toHaveAttribute('aria-required', 'true')
    }
    expect(submitButton()).toHaveAttribute('type', 'submit')
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/classes')
  })

  it('adds the email to teachers who share a name', async () => {
    mockApi({ available: [[mary, ken, teacher('Mary', 'mary.tan@gmail.com')]] })
    renderForm()
    await waitForTeachers()
    expect(optionLabels(teacherSelect())).toEqual([
      'Assign a form teacher',
      'Mary (mary@gmail.com)',
      'Ken',
      'Mary (mary.tan@gmail.com)',
    ])
  })

  it('shows a disabled "Loading teachers…" select while the options load', async () => {
    let resolve!: (res: Response) => void
    mockApi({ available: [new Promise<Response>((r) => (resolve = r))] })
    renderForm()

    expect(teacherSelect()).toBeDisabled()
    expect(teacherSelect()).toHaveDisplayValue('Loading teachers…')

    resolve(json({ data: [mary] }))
    await waitForTeachers()
    // The empty choice survives the options loading in.
    expect(teacherSelect()).toHaveValue('')
    expect(teacherSelect()).toHaveDisplayValue('Assign a form teacher')
  })

  it('disables the select and links to Add Teacher when no teacher is available', async () => {
    mockApi({ available: [[]] })
    const { user } = renderForm()

    const hint = await screen.findByText('No existing teachers.', { exact: false })
    expect(teacherSelect()).toBeDisabled()
    expect(teacherSelect()).toHaveDisplayValue('Assign a form teacher')
    expect(teacherSelect()).toHaveAccessibleDescription('No existing teachers. Add a teacher')
    const link = within(hint).getByRole('link', { name: 'Add a teacher' })
    expect(link).toHaveAttribute('href', '/teachers/new')

    // Submitting still explains what is missing.
    await user.click(submitButton())
    expect(await screen.findByText('Form teacher is required.')).toBeInTheDocument()
    expect(link).toHaveAccessibleDescription('Form teacher is required.')

    await user.click(link)
    expect(await screen.findByText('Add Teacher form')).toBeInTheDocument()
  })

  it('focuses the "Add a teacher" link when only the (disabled) Form Teacher is invalid', async () => {
    mockApi({ available: [[]] })
    const { user } = renderForm()
    const link = await screen.findByRole('link', { name: 'Add a teacher' })

    await user.selectOptions(levelSelect(), 'Primary 1')
    await user.type(nameInput(), 'Class 1A')
    await user.click(submitButton())

    await waitFor(() => expect(link).toHaveFocus())
    expect(link).toHaveAccessibleDescription('Form teacher is required.')
  })

  it('comes back to Add Class after adding a teacher from the "Add a teacher" link', async () => {
    const available: Teacher[][] = [[], [mary]]
    jest.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
      if (url === '/api/teachers' && init?.method === 'POST') return json(mary, 201)
      if (url === '/api/teachers?available=true') return json({ data: available.shift() ?? [mary] })
      throw new Error(`Unexpected request ${String(url)}`)
    })
    const user = userEvent.setup()
    renderWithProviders(
      <Routes>
        <Route path="/classes/new" element={<AddClassForm />} />
        <Route path="/teachers/new" element={<AddTeacherForm />} />
        <Route path="/teachers" element={<p>Teachers list</p>} />
      </Routes>,
      { route: '/classes/new' },
    )

    await user.click(await screen.findByRole('link', { name: 'Add a teacher' }))
    await user.type(await screen.findByLabelText('Name'), 'Mary')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Subject' }), 'Science')
    await user.type(screen.getByLabelText('Email Address'), 'mary@gmail.com')
    await user.type(screen.getByLabelText('Work Contact Number'), '67363939')
    await user.click(screen.getByRole('button', { name: 'Add Teacher' }))

    // Back on Add Class (not the teachers list), with the new teacher to pick.
    await waitFor(() => expect(teacherSelect()).toBeEnabled())
    expect(screen.queryByText('Teachers list')).not.toBeInTheDocument()
    expect(optionLabels(teacherSelect())).toEqual(['Assign a form teacher', 'Mary'])
  })

  it('shows an inline error with Retry when the teachers cannot be loaded', async () => {
    mockApi({ available: [json({ error: 'Service unavailable' }, 503), [mary]] })
    const { user } = renderForm()

    const retry = await screen.findByRole('button', { name: 'Retry' })
    expect(screen.getByText('Could not load teachers.')).toBeInTheDocument()
    expect(teacherSelect()).toBeDisabled()
    expect(teacherSelect()).toHaveAccessibleDescription('Could not load teachers. Retry')

    await user.click(retry)
    await waitForTeachers()
    expect(optionLabels(teacherSelect())).toEqual(['Assign a form teacher', 'Mary'])
    expect(screen.queryByText('Could not load teachers.')).not.toBeInTheDocument()
  })

  // A refetch of a query without data is back to `pending`; `isListUnavailable` keeps the
  // error hint (and the focused button) mounted meanwhile.
  it('keeps a focused "Retrying…" button while the options reload, then focuses the select', async () => {
    let resolve!: (res: Response) => void
    const fetchMock = mockApi({
      available: [
        json({ error: 'Service unavailable' }, 503),
        new Promise<Response>((r) => (resolve = r)),
      ],
    })
    const { user } = renderForm()

    await user.click(await screen.findByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    const retrying = screen.getByRole('button', { name: 'Retrying…' })
    expect(retrying).toHaveAttribute('aria-disabled', 'true')
    expect(retrying).toHaveFocus()
    await user.click(retrying)
    expect(fetchMock).toHaveBeenCalledTimes(2)

    resolve(json({ data: [mary] }))
    await waitForTeachers()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(teacherSelect()).toHaveFocus())
  })
})

describe('unsaved changes', () => {
  it('asks before leaving a dirty form and stays on Keep editing', async () => {
    mockApi()
    const { user } = renderForm()
    await user.type(nameInput(), 'Class 1A')
    await user.click(screen.getByRole('link', { name: 'Back' }))

    const dialog = await screen.findByRole('dialog', { name: 'Discard this class?' })
    await user.click(within(dialog).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(nameInput()).toHaveValue('Class 1A')
  })

  it('also guards the "Add a teacher" link and leaves on Discard', async () => {
    mockApi({ available: [[]] })
    const { user } = renderForm()
    await user.type(nameInput(), 'Class 1A')
    await user.click(await screen.findByRole('link', { name: 'Add a teacher' }))

    const dialog = await screen.findByRole('dialog', { name: 'Discard this class?' })
    await user.click(within(dialog).getByRole('button', { name: 'Discard' }))
    expect(await screen.findByText('Add Teacher form')).toBeInTheDocument()
  })

  it('leaves at once when nothing was entered', async () => {
    mockApi()
    const { user } = renderForm()
    await user.click(screen.getByRole('link', { name: 'Back' }))
    expect(await screen.findByText('Classes list')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('validation', () => {
  it('shows all three messages on an empty submit and sends no POST', async () => {
    const fetchMock = mockApi()
    const { user } = renderForm()
    await waitForTeachers()
    await user.click(submitButton())

    expect(await screen.findByText('Class level is required.')).toBeInTheDocument()
    expect(screen.getByText('Class name is required.')).toBeInTheDocument()
    expect(screen.getByText('Form teacher is required.')).toBeInTheDocument()
    for (const field of [levelSelect(), nameInput(), teacherSelect()]) {
      expect(field).toHaveAttribute('aria-invalid', 'true')
    }
    expect(levelSelect()).toHaveAccessibleDescription('Class level is required.')
    expect(teacherSelect()).toHaveAccessibleDescription('Form teacher is required.')
    expect(levelSelect()).toHaveFocus()
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('does not validate before submit, then clears errors as fields are fixed', async () => {
    mockApi()
    const { user } = renderForm()
    await waitForTeachers()
    await user.type(nameInput(), '   ')
    await user.tab()
    expect(screen.queryByText('Class name is required.')).not.toBeInTheDocument()

    await user.click(submitButton())
    await screen.findByText('Class name is required.')
    await user.type(nameInput(), 'Class 1A')
    await waitFor(() =>
      expect(screen.queryByText('Class name is required.')).not.toBeInTheDocument(),
    )
    await user.selectOptions(levelSelect(), 'Primary 3')
    await user.selectOptions(teacherSelect(), 'ken@gmail.com')
    await waitFor(() =>
      expect(screen.queryByText('Form teacher is required.')).not.toBeInTheDocument(),
    )
    expect(screen.queryByText('Class level is required.')).not.toBeInTheDocument()
  })
})

describe('submitting', () => {
  it('posts exactly the normalised body, toasts and navigates back', async () => {
    const fetchMock = mockApi()
    const { user, queryClient } = renderForm()
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries')

    await fillValid(user)
    await user.click(submitButton())

    expect(await screen.findByText('Classes list')).toBeInTheDocument()
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')!
    expect(post[0]).toBe('/api/classes')
    expect(JSON.parse(post[1]?.body as string)).toStrictEqual({
      level: 'Primary 1',
      name: 'Class 1A',
      teacherEmail: 'mary@gmail.com',
    })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: classKeys.all })
    // Only the available list goes stale; the teachers list doesn't change.
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: teacherKeys.available(),
      refetchType: 'none',
    })
    expect(invalidate).not.toHaveBeenCalledWith({ queryKey: teacherKeys.all })
    expect(toast.success).toHaveBeenCalledWith('Class added')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the new class on the list after adding', async () => {
    const classes: unknown[] = []
    mockApi({ classes })
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(classKeys.list(), { data: [] })
    const { user } = renderForm({ withClassesPage: true, queryClient })

    await fillValid(user)
    classes.push(class1A)
    await user.click(submitButton())

    expect(await screen.findByRole('heading', { name: 'Classes' })).toBeInTheDocument()
    expect(await screen.findByRole('cell', { name: 'Class 1A' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Mary' })).toBeInTheDocument()
  })

  it('drops the chosen teacher from the cached options without refetching them', async () => {
    const fetchMock = mockApi({ available: [[mary, ken], [ken]] })
    const { user, queryClient } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    expect(await screen.findByText('Classes list')).toBeInTheDocument()
    expect(
      fetchMock.mock.calls.filter(([url]) => url === '/api/teachers?available=true'),
    ).toHaveLength(1)
    expect(queryClient.getQueryData(teacherKeys.available())).toEqual({ data: [ken] })
    expect(queryClient.getQueryState(teacherKeys.available())?.isInvalidated).toBe(true)
  })

  it('ignores Enter while the request is in flight', async () => {
    let resolve!: (res: Response) => void
    const fetchMock = mockApi({ post: new Promise<Response>((r) => (resolve = r)) })
    const { user } = renderForm()

    await fillValid(user)
    await user.type(nameInput(), '{Enter}')
    await screen.findByRole('button', { name: 'Adding…' })
    await user.keyboard('{Enter}{Enter}')

    resolve(json(class1A, 201))
    expect(await screen.findByText('Classes list')).toBeInTheDocument()
    expect(fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(1)
    expect(toast.success).toHaveBeenCalledTimes(1)
  })

  // The disabled fieldset appears a render after validation + mutation start; the in-flight
  // guard covers an Enter pressed before that.
  it('sends a single POST for back-to-back Enter presses', async () => {
    let resolve!: (res: Response) => void
    const fetchMock = mockApi({ post: new Promise<Response>((r) => (resolve = r)) })
    const { user } = renderForm()

    await fillValid(user)
    await user.type(nameInput(), '{Enter}{Enter}')
    resolve(json(class1A, 201))
    await screen.findByText('Classes list')
    expect(fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(1)
  })

  it('disables the form while the request is in flight', async () => {
    let resolve!: (res: Response) => void
    const fetchMock = mockApi({ post: new Promise<Response>((r) => (resolve = r)) })
    const { user } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    const pending = await screen.findByRole('button', { name: 'Adding…' })
    expect(pending).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('Adding class…')
    expect(screen.getByRole('form', { name: 'Add Class' })).toHaveAttribute('aria-busy', 'true')
    expect(nameInput()).toBeDisabled()
    await user.click(pending)

    resolve(json(class1A, 201))
    expect(await screen.findByText('Classes list')).toBeInTheDocument()
    expect(fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(1)
  })

  it('shows a duplicate class 409 under Class Name and focuses it', async () => {
    mockApi({ post: json({ error: 'Class Class 1A in Primary 1 already exists' }, 409) })
    const { user } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    const message = 'A class with this name already exists in Primary 1.'
    expect(await screen.findByText(message)).toBeVisible()
    expect(nameInput()).toHaveAttribute('aria-invalid', 'true')
    expect(nameInput()).toHaveAccessibleDescription(message)
    await waitFor(() => expect(nameInput()).toHaveFocus())
    expect(teacherSelect()).toHaveValue('mary@gmail.com')
    expect(toast.error).not.toHaveBeenCalled()
    expect(screen.queryByText('Classes list')).not.toBeInTheDocument()

    // The error depends on the level too: changing it clears the error.
    await user.selectOptions(levelSelect(), 'Primary 2')
    await waitFor(() => expect(screen.queryByText(message)).not.toBeInTheDocument())
  })

  it.each([
    [
      409,
      'Teacher mary@gmail.com is already the form teacher of another class',
      'Mary is already the form teacher of another class. Choose another teacher.',
    ],
    [
      400,
      'No teacher with email mary@gmail.com',
      'This teacher no longer exists. Choose another teacher.',
    ],
  ])(
    'shows a %i teacher error under Form Teacher, clears the choice and refetches',
    async (status, apiMessage, message) => {
      const fetchMock = mockApi({
        available: [[mary, ken], [ken]],
        post: json({ error: apiMessage }, status),
      })
      const { user } = renderForm()

      await fillValid(user)
      await user.click(submitButton())

      expect(await screen.findByText(message)).toBeVisible()
      expect(teacherSelect()).toHaveAccessibleDescription(message)
      expect(teacherSelect()).toHaveValue('')
      await waitFor(() =>
        expect(optionLabels(teacherSelect())).toEqual(['Assign a form teacher', 'Ken']),
      )
      await waitFor(() => expect(teacherSelect()).toHaveFocus())
      expect(
        fetchMock.mock.calls.filter(([url]) => url === '/api/teachers?available=true'),
      ).toHaveLength(2)
      expect(toast.error).not.toHaveBeenCalled()

      // Picking another teacher clears the server error.
      await user.selectOptions(teacherSelect(), 'ken@gmail.com')
      await waitFor(() => expect(screen.queryByText(message)).not.toBeInTheDocument())
    },
  )

  it.each([
    [500, 'Database unavailable'],
    [400, 'Request body must be a JSON object'],
    [409, 'Something else conflicted'],
  ])('shows a %i error as a toast, stays and refocuses the button', async (status, message) => {
    mockApi({ post: json({ error: message }, status) })
    const { user } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message))
    expect(submitButton()).toBeEnabled()
    await waitFor(() => expect(submitButton()).toHaveFocus())
    expect(nameInput()).toHaveValue(' Class 1A ')
    expect(screen.queryByText('Classes list')).not.toBeInTheDocument()
  })

  it('shows a backend validation 400 under its field', async () => {
    mockApi({ post: json({ error: 'name: Must contain visible characters' }, 400) })
    const { user } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    expect(await screen.findByText('Must contain visible characters')).toBeVisible()
    expect(nameInput()).toHaveAccessibleDescription('Must contain visible characters')
    await waitFor(() => expect(nameInput()).toHaveFocus())
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('focuses the "Add a teacher" link when a teacher error leaves no options', async () => {
    mockApi({
      available: [[mary], []],
      post: json(
        { error: 'Teacher mary@gmail.com is already the form teacher of another class' },
        409,
      ),
    })
    const { user } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    const link = await screen.findByRole('link', { name: 'Add a teacher' })
    await waitFor(() => expect(link).toHaveFocus())
    expect(link).toHaveAccessibleDescription(
      'Mary is already the form teacher of another class. Choose another teacher.',
    )
    expect(teacherSelect()).toBeDisabled()
  })

  it('toasts a generic message for a network failure', async () => {
    mockApi({ post: new TypeError('Failed to fetch') })
    const { user } = renderForm()

    await fillValid(user)
    await user.click(submitButton())

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Could not add the class. Please try again.'),
    )
  })
})
