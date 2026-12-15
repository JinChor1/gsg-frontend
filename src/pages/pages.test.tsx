import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, Route, Routes } from 'react-router'
import { Component as AddClassPage } from '@/pages/add-class-page'
import { Component as AddTeacherPage } from '@/pages/add-teacher-page'
import { Component as ClassesPage } from '@/pages/classes-page'
import { Component as NotFoundPage } from '@/pages/not-found-page'
import { Component as TeachersPage } from '@/pages/teachers-page'
import { mockFetchOnce, renderWithProviders } from '@/test/test-utils'

beforeEach(() => mockFetchOnce({ data: [] }))
afterEach(() => jest.restoreAllMocks())

it.each([
  [TeachersPage, 'Teachers'],
  [AddTeacherPage, 'Add Teacher'],
  [ClassesPage, 'Classes'],
  [AddClassPage, 'Add Class'],
  [NotFoundPage, 'Page not found'],
])('renders page heading', async (Page, heading) => {
  renderWithProviders(<Page />)
  expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument()
})

it.each([
  [TeachersPage, 'Teachers · School Portal'],
  [AddTeacherPage, 'Add Teacher · School Portal'],
  [ClassesPage, 'Classes · School Portal'],
  [AddClassPage, 'Add Class · School Portal'],
  [NotFoundPage, 'Page not found · School Portal'],
])('sets the document title', async (Page, title) => {
  renderWithProviders(<Page />)
  await waitFor(() => expect(document.title).toBe(title))
})

it('leaves focus alone on first load and focuses the heading after client-side navigation', async () => {
  const user = userEvent.setup()
  renderWithProviders(
    <Routes>
      <Route
        path="/"
        element={
          <>
            <Link to="/classes">Go</Link>
            <ClassesPage />
          </>
        }
      />
      <Route path="/classes" element={<ClassesPage />} />
    </Routes>,
  )
  expect(screen.getByRole('heading', { name: 'Classes' })).not.toHaveFocus()

  await user.click(screen.getByRole('link', { name: 'Go' }))
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Classes' })).toHaveFocus())
})
