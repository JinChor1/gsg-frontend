import { screen } from '@testing-library/react'
import { RootLayout } from '@/app/root-layout'
import { renderWithProviders } from '@/test/test-utils'

it('renders navigation links', () => {
  renderWithProviders(<RootLayout />, { route: '/teachers' })
  expect(screen.getByRole('link', { name: 'Teachers' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('link', { name: 'Classes' })).toBeInTheDocument()
})
