import type { UseQueryResult } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { AddTeacherButton } from '@/features/teachers/components/add-teacher-button'
import { TeachersTable, TeachersTableSkeleton } from '@/features/teachers/components/teachers-table'
import { isListUnavailable } from '@/features/teachers/list-state'
import type { Teacher } from '@/features/teachers/schema'

type TeachersQuery = UseQueryResult<Teacher[]>

const EMPTY_TEXT = 'There are no existing teachers yet.'

/** Card holding the teachers list in its loading / error / empty / filled states. */
export function TeacherListCard({ query }: { query: TeachersQuery }) {
  const { data, error, isError, isFetching, errorUpdatedAt, refetch } = query
  const contentRef = useRef<HTMLDivElement>(null)
  const retryRequested = useRef(false)
  const hasData = data !== undefined

  useEffect(() => {
    if (isError && hasData) toast.error("Couldn't refresh teachers")
  }, [isError, hasData, errorUpdatedAt])

  // After a successful Retry the button unmounts: put focus on the content that replaced it.
  useEffect(() => {
    if (hasData && retryRequested.current) {
      retryRequested.current = false
      contentRef.current?.focus()
    }
  }, [hasData])

  const retry = () => {
    // aria-disabled (not disabled) keeps focus on the button while retrying.
    if (isFetching) return
    retryRequested.current = true
    void refetch()
  }

  let content
  let status = ''
  if (data) {
    status = data.length === 0 ? EMPTY_TEXT : `${data.length} teachers`
    content =
      data.length === 0 ? (
        // Figma "Teachers – Empty State"
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <p className="font-medium">{EMPTY_TEXT}</p>
          <AddTeacherButton />
        </div>
      ) : (
        <TeachersTable teachers={data} />
      )
  } else if (isListUnavailable(query)) {
    content = (
      <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="text-destructive font-medium">Could not load teachers.</p>
        {error && <p className="text-muted-foreground">{error.message}</p>}
        <Button variant="outline" onClick={retry} aria-disabled={isFetching}>
          {isFetching ? 'Retrying…' : 'Retry'}
        </Button>
      </div>
    )
  } else {
    status = 'Loading teachers…'
    content = <TeachersTableSkeleton />
  }

  return (
    <Card>
      <CardContent ref={contentRef} tabIndex={-1} className="outline-none">
        <p role="status" className="sr-only">
          {status}
        </p>
        {content}
      </CardContent>
    </Card>
  )
}
