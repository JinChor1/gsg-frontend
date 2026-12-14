---
name: write-tests
description: Write or extend Jest + React Testing Library tests for frontend code with the project's helpers. Use when asked to add tests, raise coverage, or after implementing a component/hook/schema.
---

# Write frontend tests

Helpers (`src/test/`):

- `renderWithProviders(ui, { route, queryClient })` — QueryClient (no retries) + MemoryRouter.
- `mockFetchOnce(body, { status })` — stubs one `fetch` response. Restore with `jest.restoreAllMocks()` in `afterEach`.
- `createTestQueryClient()`.

Template:

```tsx
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, mockFetchOnce } from '@/test/test-utils'

afterEach(() => jest.restoreAllMocks())

it('shows API error when creating fails', async () => {
  mockFetchOnce({ error: 'Email already exists' }, { status: 409 })
  const user = userEvent.setup()
  renderWithProviders(<TeacherForm />)
  await user.type(screen.getByLabelText(/name/i), 'Mary')
  // ...
  await user.click(screen.getByRole('button', { name: /add/i }))
  expect(await screen.findByText('Email already exists')).toBeInTheDocument()
})
```

Checklist: happy path · validation messages · API error · loading & empty state · keyboard interaction for dialogs/selects.
Run: `npm test -- <file>` then `npm run test:coverage` (≥ 70%).
