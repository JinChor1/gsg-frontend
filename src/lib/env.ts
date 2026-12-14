/** Typed access to build-time env vars. Keep VITE_* values non-secret: they ship to the browser. */
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
} as const
