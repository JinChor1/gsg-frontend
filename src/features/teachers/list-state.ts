import type { UseQueryResult } from '@tanstack/react-query'
import type { Teacher } from '@/features/teachers/schema'

/**
 * The error panel shows only when there is nothing to display: after a failed first load,
 * and while the user's Retry of it is in flight (the query is back to pending, but an error
 * has been seen). A failed *background* refetch keeps the table and only toasts.
 */
export const isListUnavailable = (query: UseQueryResult<Teacher[]>) =>
  !query.data && (query.isError || (query.isPending && query.errorUpdateCount > 0))
