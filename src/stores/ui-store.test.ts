import { act } from '@testing-library/react'
import { useUiStore } from '@/stores/ui-store'

it('toggles the sidebar', () => {
  expect(useUiStore.getState().sidebarOpen).toBe(true)
  act(() => useUiStore.getState().toggleSidebar())
  expect(useUiStore.getState().sidebarOpen).toBe(false)
})
