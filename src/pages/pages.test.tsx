import { screen } from '@testing-library/react'
import { Component as ClassesPage } from '@/pages/classes-page'
import { Component as NotFoundPage } from '@/pages/not-found-page'
import { Component as TeachersPage } from '@/pages/teachers-page'
import { renderWithProviders } from '@/test/test-utils'

it.each([
  [TeachersPage, 'Teachers'],
  [ClassesPage, 'Classes'],
  [NotFoundPage, 'Page not found'],
])('renders page heading', (Page, heading) => {
  renderWithProviders(<Page />)
  expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
})
