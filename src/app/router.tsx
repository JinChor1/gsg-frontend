import type { QueryClient } from '@tanstack/react-query'
import { createBrowserRouter, Navigate } from 'react-router'
import { HydrateFallback } from '@/app/hydrate-fallback'
import { RootLayout } from '@/app/root-layout'
import { classesListQuery } from '@/features/classes/queries'
import { availableTeachersQuery, teachersListQuery } from '@/features/teachers/queries'

/**
 * Route-level code splitting: each page is its own chunk, loaded on navigation.
 * Loaders start data requests in parallel with the page chunk (no fetch-after-render waterfall).
 */
export function createAppRouter(queryClient: QueryClient) {
  // Non-blocking: kick off (or reuse) a fetch and render at once. Errors are swallowed here;
  // the page's own query shows the error state with Retry.
  const prefetch = (query: Parameters<QueryClient['ensureQueryData']>[0]) => () => {
    queryClient.ensureQueryData(query).catch(() => {})
    return null
  }

  return createBrowserRouter([
    {
      element: <RootLayout />,
      HydrateFallback,
      children: [
        { index: true, element: <Navigate to="/teachers" replace /> },
        {
          path: 'teachers',
          loader: prefetch(teachersListQuery),
          lazy: () => import('@/pages/teachers-page'),
        },
        { path: 'teachers/new', lazy: () => import('@/pages/add-teacher-page') },
        {
          path: 'classes',
          loader: prefetch(classesListQuery),
          lazy: () => import('@/pages/classes-page'),
        },
        {
          path: 'classes/new',
          // The Form Teacher options load in parallel with the form chunk.
          loader: prefetch(availableTeachersQuery),
          lazy: () => import('@/pages/add-class-page'),
        },
        { path: '*', lazy: () => import('@/pages/not-found-page') },
      ],
    },
  ])
}
