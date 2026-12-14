import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Link, Route, Routes, useNavigate } from 'react-router'
import { UnsavedChangesGuard } from '@/components/common/unsaved-changes-guard'
import { SAVED_NAV_STATE } from '@/lib/nav-state'
import { renderWithProviders } from '@/test/test-utils'

function Form() {
  const [value, setValue] = useState('')
  const navigate = useNavigate()
  return (
    <>
      <label>
        Name
        <input value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      <Link to="/list">Back</Link>
      <Link to="/form?tab=2">Same page</Link>
      <button type="button" onClick={() => void navigate('/list', { state: SAVED_NAV_STATE })}>
        Save
      </button>
      <UnsavedChangesGuard when={value !== ''} title="Discard this thing?" />
    </>
  )
}

function renderGuard() {
  const user = userEvent.setup()
  renderWithProviders(
    <Routes>
      <Route path="/form" element={<Form />} />
      <Route path="/list" element={<p>List page</p>} />
    </Routes>,
    { route: '/form' },
  )
  return { user }
}

const nameInput = () => screen.getByRole('textbox', { name: 'Name' })

it('leaves without asking when the form is clean', async () => {
  const { user } = renderGuard()
  await user.click(screen.getByRole('link', { name: 'Back' }))
  expect(await screen.findByText('List page')).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('asks before leaving a dirty form; Keep editing stays with the input intact', async () => {
  const { user } = renderGuard()
  await user.type(nameInput(), 'Mary')
  await user.click(screen.getByRole('link', { name: 'Back' }))

  const dialog = await screen.findByRole('dialog', { name: 'Discard this thing?' })
  expect(dialog).toHaveAccessibleDescription('The details you entered will be lost.')
  const keep = within(dialog).getByRole('button', { name: 'Keep editing' })
  expect(keep).toHaveFocus()

  await user.click(keep)
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(nameInput()).toHaveValue('Mary')
  expect(screen.queryByText('List page')).not.toBeInTheDocument()
})

it('leaves on Discard', async () => {
  const { user } = renderGuard()
  await user.type(nameInput(), 'Mary')
  await user.click(screen.getByRole('link', { name: 'Back' }))

  const dialog = await screen.findByRole('dialog', { name: 'Discard this thing?' })
  await user.click(within(dialog).getByRole('button', { name: 'Discard' }))
  expect(await screen.findByText('List page')).toBeInTheDocument()
})

it('treats Esc as Keep editing', async () => {
  const { user } = renderGuard()
  await user.type(nameInput(), 'Mary')
  await user.click(screen.getByRole('link', { name: 'Back' }))

  const dialog = await screen.findByRole('dialog', { name: 'Discard this thing?' })
  // Esc on a modal <dialog> fires a cancelable `cancel` event (jsdom doesn't map the key).
  const cancel = new Event('cancel', { cancelable: true })
  fireEvent(dialog, cancel)
  expect(cancel.defaultPrevented).toBe(true)
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(nameInput()).toHaveValue('Mary')

  // Still guarded afterwards.
  await user.click(screen.getByRole('link', { name: 'Back' }))
  expect(await screen.findByRole('dialog', { name: 'Discard this thing?' })).toBeInTheDocument()
})

it('does not ask after a save (navigation with SAVED_NAV_STATE)', async () => {
  const { user } = renderGuard()
  await user.type(nameInput(), 'Mary')
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByText('List page')).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('does not ask for a navigation that stays on the same page', async () => {
  const { user } = renderGuard()
  await user.type(nameInput(), 'Mary')
  await user.click(screen.getByRole('link', { name: 'Same page' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(nameInput()).toHaveValue('Mary')
})
