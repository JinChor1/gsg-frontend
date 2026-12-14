import type { UseQueryResult } from '@tanstack/react-query'
import { useEffect, useRef, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { isListUnavailable } from '@/lib/list-state'

type Props<T> = {
  query: UseQueryResult<T[]>
  /** Plural, lower-case noun used in status and error text, e.g. "teachers". */
  noun: string
  /** Empty-state text, e.g. "There are no existing teachers yet." */
  emptyText: string
  /** The empty state's centred action (e.g. "+ Add Teacher"). */
  emptyAction: ReactNode
  /** The loading placeholder (a skeleton table). */
  skeleton: ReactNode
  /** Renders the filled list. */
  children: (items: T[]) => ReactNode
}

/** Card holding a list in its loading / error / empty / filled states. */
export function ListCard<T>({ query, noun, emptyText, emptyAction, skeleton, children }: Props<T>) {
  const { data, error, isError, isFetching, errorUpdatedAt, refetch } = query
  const contentRef = useRef<HTMLDivElement>(null)
  const retryRequested = useRef(false)
  const hasData = data !== undefined

  useEffect(() => {
    if (isError && hasData) toast.error(`Couldn't refresh ${noun}`)
  }, [isError, hasData, errorUpdatedAt, noun])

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
    status = data.length === 0 ? emptyText : `${data.length} ${noun}`
    content =
      data.length === 0 ? (
        // Figma "… – Empty State"
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          {/* The status region already reads the text: hide this copy from assistive tech. */}
          <p aria-hidden="true" className="font-medium">
            {emptyText}
          </p>
          {emptyAction}
        </div>
      ) : (
        children(data)
      )
  } else if (isListUnavailable(query)) {
    content = (
      <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="text-destructive font-medium">{`Could not load ${noun}.`}</p>
        {error && <p className="text-muted-foreground">{error.message}</p>}
        <Button variant="outline" onClick={retry} aria-disabled={isFetching}>
          {isFetching ? 'Retrying…' : 'Retry'}
        </Button>
      </div>
    )
  } else {
    status = `Loading ${noun}…`
    content = skeleton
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
