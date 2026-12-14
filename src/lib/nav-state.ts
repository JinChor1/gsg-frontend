/**
 * Navigation state for the successful exit of a form (e.g. after "Add Class"): the
 * unsaved-changes guard lets it through even though the form is still dirty.
 */
export const SAVED_NAV_STATE = { saved: true } as const

/** Paths a form may return to after saving (whitelist: never navigate to arbitrary state). */
const RETURN_PATHS = ['/classes/new'] as const

/** State for a link from Add Class to Add Teacher: come back to Add Class after saving. */
export const RETURN_TO_ADD_CLASS = { returnTo: '/classes/new' } as const

/** The whitelisted `returnTo` of a location state, if any. */
export function returnPathFrom(state: unknown): string | undefined {
  const returnTo = (state as { returnTo?: unknown } | null)?.returnTo
  return RETURN_PATHS.find((path) => path === returnTo)
}
