import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { RootLayout } from '@/app/root-layout'

// Route-level code splitting: each page is its own chunk, loaded on navigation.
const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <Navigate to="/teachers" replace /> },
      { path: 'teachers', lazy: () => import('@/pages/teachers-page') },
      { path: 'classes', lazy: () => import('@/pages/classes-page') },
      { path: '*', lazy: () => import('@/pages/not-found-page') },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
