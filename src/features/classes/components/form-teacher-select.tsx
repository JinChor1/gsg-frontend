import type { UseQueryResult } from '@tanstack/react-query'
import { useEffect, useRef, type RefObject } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { Link } from 'react-router'
import { FieldMessage } from '@/components/common/field-message'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { formTeacherOptions } from '@/features/classes/form-teacher-options'
import type { Teacher } from '@/features/teachers/schema'
import { isListUnavailable } from '@/lib/list-state'
import { RETURN_TO_ADD_CLASS } from '@/lib/nav-state'

const SELECT_ID = 'class-teacher'
const HINT_ID = 'class-teacher-hint'
const ERROR_ID = 'class-teacher-error'

type Props = {
  /** Teachers who are not yet a form teacher. */
  query: UseQueryResult<Teacher[]>
  registration: UseFormRegisterReturn<'teacherEmail'>
  error?: string
  /** The "Add a teacher" link (shown when no teacher is available), for focus management. */
  addTeacherLinkRef: RefObject<HTMLAnchorElement | null>
}

/**
 * Form Teacher select (Figma 6-997 + "Fields" → Form Teacher). Options load from
 * `GET /api/teachers?available=true`; while loading, on error and when no teacher is available
 * the select is disabled and a hint below says why.
 */
export function FormTeacherSelect({ query, registration, error, addTeacherLinkRef }: Props) {
  const { data, isFetching, refetch } = query
  const selectRef = useRef<HTMLSelectElement | null>(null)
  const retryRequested = useRef(false)
  const hasData = data !== undefined

  // After a successful Retry the button unmounts: move focus to what replaced it.
  useEffect(() => {
    if (hasData && retryRequested.current) {
      retryRequested.current = false
      if (selectRef.current?.disabled) addTeacherLinkRef.current?.focus()
      else selectRef.current?.focus()
    }
  }, [hasData, addTeacherLinkRef])

  let placeholder = 'Assign a form teacher'
  let hint = null
  if (isListUnavailable(query)) {
    // Stays mounted while the Retry is in flight (the query is back to pending then).
    hint = (
      <p id={HINT_ID} className="text-destructive flex flex-wrap items-center gap-x-2 text-sm">
        Could not load teachers.
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto p-0"
          // aria-disabled (not disabled) keeps focus on the button while retrying.
          aria-disabled={isFetching}
          onClick={() => {
            if (isFetching) return
            retryRequested.current = true
            void refetch()
          }}
        >
          {isFetching ? 'Retrying…' : 'Retry'}
        </Button>
      </p>
    )
  } else if (!data) {
    placeholder = 'Loading teachers…'
  } else if (data.length === 0) {
    hint = (
      <p id={HINT_ID} className="text-muted-foreground text-sm">
        No existing teachers.{' '}
        <Link
          ref={addTeacherLinkRef}
          to="/teachers/new"
          // Add Teacher comes back here after saving.
          state={RETURN_TO_ADD_CLASS}
          // The select is disabled, so the link carries the field's error when focused.
          aria-describedby={error ? ERROR_ID : undefined}
          className="text-primary focus-visible:outline-ring rounded-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Add a teacher
        </Link>
      </p>
    )
  }

  const options = data ? formTeacherOptions(data) : []
  const describedBy = [hint && HINT_ID, error && ERROR_ID].filter(Boolean).join(' ') || undefined

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={SELECT_ID}>Form Teacher</FieldLabel>
      <NativeSelect
        id={SELECT_ID}
        className="w-full"
        aria-required="true"
        aria-invalid={!!error}
        aria-describedby={describedBy}
        {...registration}
        ref={(element) => {
          registration.ref(element)
          selectRef.current = element
        }}
        disabled={options.length === 0}
      >
        {/* Always the same first element, so the empty selection survives options loading. */}
        <NativeSelectOption value="" disabled>
          {placeholder}
        </NativeSelectOption>
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {hint}
      <FieldMessage id={ERROR_ID}>{error}</FieldMessage>
    </Field>
  )
}
