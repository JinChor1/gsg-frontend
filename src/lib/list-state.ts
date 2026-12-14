import type { UseQueryResult } from '@tanstack/react-query'

/**
 * The error panel shows only when there is nothing to display: after a failed first load,
 * and while the user's Retry of it is in flight (the query is back to pending, but an error
 * has been seen). A failed *background* refetch keeps the table and only toasts.
 */
export const isListUnavailable = (query: UseQueryResult<unknown[]>) =>
  !query.data && (query.isError || (query.isPending && query.errorUpdateCount > 0))

/**
 * The header "+ Add" button: hidden on the empty state (which has its own centred button) and
 * while the first load is pending (so it doesn't flash in and out); shown on error.
 */
export const showHeaderAddButton = (query: UseQueryResult<unknown[]>) =>
  query.data ? query.data.length > 0 : isListUnavailable(query)
