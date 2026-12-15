import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { RootLayout } from '@/app/root-layout'
import { renderWithProviders } from '@/test/test-utils'

const renderLayout = (route: string) =>
  renderWithProviders(
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<p>Home</p>} />
        <Route path="/teachers" element={<p>Teachers page</p>} />
        <Route path="/teachers/new" element={<p>Add Teacher page</p>} />
        <Route path="/classes" element={<p>Classes page</p>} />
      </Route>
    </Routes>,
    { route },
  )

it('renders the School Portal header and the Classes / Teachers tabs', () => {
  renderLayout('/teachers')
  expect(screen.getByRole('banner')).toHaveTextContent('School Portal')
  expect(screen.getByRole('link', { name: 'School Portal' })).toHaveAttribute('href', '/')

  const nav = screen.getByRole('navigation', { name: 'Main' })
  const tabs = within(nav).getAllByRole('link')
  expect(tabs.map((tab) => [tab.textContent, tab.getAttribute('href')])).toEqual([
    ['Classes', '/classes'],
    ['Teachers', '/teachers'],
  ])
})

it('renders the routed page inside main', () => {
  renderLayout('/teachers')
  expect(within(screen.getByRole('main')).getByText('Teachers page')).toBeInTheDocument()
})

it.each([
  ['/teachers', 'page'],
  // A sub-page keeps the tab underlined but is not that exact page.
  ['/teachers/new', 'true'],
])('marks Teachers as the current tab on %s', (route, current) => {
  renderLayout(route)
  const tab = screen.getByRole('link', { name: 'Teachers' })
  expect(tab).toHaveAttribute('aria-current', current)
  expect(tab).toHaveClass('border-primary')
  expect(screen.getByRole('link', { name: 'Classes' })).not.toHaveAttribute('aria-current')
})

it('marks Classes as the current tab on /classes', () => {
  renderLayout('/classes')
  expect(screen.getByRole('link', { name: 'Classes' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('link', { name: 'Teachers' })).not.toHaveAttribute('aria-current')
})

it('moves the current tab when navigating', async () => {
  const user = userEvent.setup()
  renderLayout('/teachers')

  await user.click(screen.getByRole('link', { name: 'Classes' }))
  expect(await screen.findByText('Classes page')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Classes' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('link', { name: 'Teachers' })).not.toHaveAttribute('aria-current')
})
