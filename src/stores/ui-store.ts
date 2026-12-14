import { create } from 'zustand'

/**
 * Client-only UI state. Server data belongs in TanStack Query, form state in
 * React Hook Form; Zustand holds the little that is left (e.g. open dialogs).
 * Always read with a selector: `useUiStore((s) => s.sidebarOpen)`.
 */
type UiState = {
  sidebarOpen: boolean
  toggleSidebar: () => void
}

export const useUiStore = create<UiState>()((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}))
