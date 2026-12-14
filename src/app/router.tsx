import type { QueryClient } from '@tanstack/react-query'
import { createBrowserRouter, Navigate } from 'react-router'
import { RootLayout } from '@/app/root-layout'
import { teachersListQuery } from '@/features/teachers/queries'

/**
 * Route-level code splitting: each page is its own chunk, loaded on navigation.
 * Loaders start data requests in parallel with the page chunk (no fetch-after-render waterfall).
 */
export function createAppRouter(queryClient: QueryClient) {
  return createBrowserRouter([
    {
      element: <RootLayout />,
      children: [
        { index: true, element: <Navigate to="/teachers" replace /> },
        {
          path: 'teachers',
          // Non-blocking: kick off (or reuse) the list fetch and render at once. Errors are
          // swallowed here; the page's own query shows the error state with Retry.
          loader: () => {
            queryClient.ensureQueryData(teachersListQuery).catch(() => {})
            return null
          },
          lazy: () => import('@/pages/teachers-page'),
        },
        { path: 'teachers/new', lazy: () => import('@/pages/add-teacher-page') },
        { path: 'classes', lazy: () => import('@/pages/classes-page') },
        { path: '*', lazy: () => import('@/pages/not-found-page') },
      ],
    },
  ])
}
