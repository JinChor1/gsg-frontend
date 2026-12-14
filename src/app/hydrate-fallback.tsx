/**
 * Rendered while the first route's lazy chunk and loader settle on initial load (React Router
 * warns without one). Nothing: the chunks are small and the page skeletons take over at once.
 */
export function HydrateFallback() {
  return null
}
