import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { AddLinkButton } from '@/components/common/add-link-button'
import { renderWithProviders } from '@/test/test-utils'

function renderButton() {
  const prefetch = jest.fn()
  const user = userEvent.setup()
  renderWithProviders(
    <Routes>
      <Route
        path="/"
        element={
          <AddLinkButton to="/things/new" prefetch={prefetch}>
            Add Thing
          </AddLinkButton>
        }
      />
      <Route path="/things/new" element={<p>Add Thing page</p>} />
    </Routes>,
  )
  return { prefetch, user, link: screen.getByRole('link', { name: 'Add Thing' }) }
}

it('is a link to the Add page named by its text, with a decorative icon', async () => {
  const { link, user } = renderButton()
  expect(link).toHaveAttribute('href', '/things/new')
  expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')

  await user.click(link)
  expect(await screen.findByText('Add Thing page')).toBeInTheDocument()
})

it('does not prefetch until there is intent', () => {
  const { prefetch } = renderButton()
  expect(prefetch).not.toHaveBeenCalled()
})

it('prefetches on hover', async () => {
  const { link, prefetch, user } = renderButton()
  await user.hover(link)
  expect(prefetch).toHaveBeenCalledTimes(1)
})

it('prefetches on keyboard focus', async () => {
  const { prefetch, user } = renderButton()
  await user.tab()
  expect(screen.getByRole('link', { name: 'Add Thing' })).toHaveFocus()
  expect(prefetch).toHaveBeenCalledTimes(1)
})

it('prefetches on touch', () => {
  const { link, prefetch } = renderButton()
  fireEvent.touchStart(link)
  expect(prefetch).toHaveBeenCalledTimes(1)
})
