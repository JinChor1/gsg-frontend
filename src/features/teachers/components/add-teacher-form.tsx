import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeftIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { FieldMessage } from '@/components/common/field-message'
import { UnsavedChangesGuard } from '@/components/common/unsaved-changes-guard'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { useCreateTeacher } from '@/features/teachers/queries'
import {
  createTeacherSchema,
  SUBJECTS,
  type CreateTeacherFormValues,
  type CreateTeacherInput,
} from '@/features/teachers/schema'
import { useGuardedSubmit } from '@/hooks/use-guarded-submit'
import { ApiError } from '@/lib/api-client'
import { returnPathFrom, SAVED_NAV_STATE } from '@/lib/nav-state'

const DEFAULT_VALUES: CreateTeacherFormValues = {
  name: '',
  subject: '',
  email: '',
  contactNumber: '',
}

const GENERIC_ERROR = 'Could not add the teacher. Please try again.'

/** Add Teacher form (Figma 6-1512, error state "Add Teacher – Error State"). */
export function AddTeacherForm() {
  const navigate = useNavigate()
  // Opened from Add Class ("Add a teacher"): go back there after saving.
  const returnTo = returnPathFrom(useLocation().state)
  const createTeacher = useCreateTeacher()
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isDirty },
  } = useForm<CreateTeacherFormValues, unknown, CreateTeacherInput>({
    resolver: zodResolver(createTeacherSchema),
    defaultValues: DEFAULT_VALUES,
    // Errors appear on submit (focus goes to the first invalid field), then update as the
    // user types. No validation on blur, so the layout can't shift under a click on Submit.
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  })

  // One pending flag: the request is in flight. (Not RHF's isSubmitting — that is also true
  // during validation, and a disabled fieldset would then block focusing the first invalid field.)
  const pending = createTeacher.isPending

  const submitRef = useRef<HTMLButtonElement>(null)
  // Where focus goes after a failed request. The fieldset is disabled while pending, so it is
  // applied once pending clears; each request is a new object, applied once.
  const [focusRequest, setFocusRequest] = useState<{ target: 'email' | 'submit' } | null>(null)
  const appliedFocusRequest = useRef<object | null>(null)
  const setFocusTarget = (target: 'email' | 'submit') => setFocusRequest({ target })
  useEffect(() => {
    if (pending || !focusRequest || appliedFocusRequest.current === focusRequest) return
    appliedFocusRequest.current = focusRequest
    if (focusRequest.target === 'submit') submitRef.current?.focus()
    else setFocus(focusRequest.target)
  }, [pending, focusRequest, setFocus])

  const submit = handleSubmit(async (values) => {
    try {
      await createTeacher.mutateAsync(values)
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // Duplicate email: show it where the user can fix it.
        setError('email', { type: 'server', message: error.message })
        setFocusTarget('email')
      } else {
        toast.error(error instanceof ApiError ? error.message : GENERIC_ERROR)
        setFocusTarget('submit')
      }
      return
    }
    toast.success('Teacher added')
    // The state tells the unsaved-changes guard that this navigation is the successful exit;
    // `replace` keeps the finished form out of history (browser Back doesn't reopen it).
    await navigate(returnTo ?? '/teachers', { state: SAVED_NAV_STATE, replace: true })
  })
  const onSubmit = useGuardedSubmit(submit)

  const describedBy = (field: keyof CreateTeacherFormValues, id: string) =>
    errors[field] ? id : undefined

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-busy={pending}
      aria-label="Add Teacher"
      className="flex flex-col gap-4"
    >
      <Card>
        <CardContent>
          <fieldset disabled={pending} className="min-w-0">
            <FieldGroup className="gap-4 md:max-w-1/2">
              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="teacher-name">Name</FieldLabel>
                <Input
                  id="teacher-name"
                  placeholder="Name"
                  // Another person's details: don't offer the admin's own autofill.
                  autoComplete="off"
                  aria-required="true"
                  aria-invalid={!!errors.name}
                  aria-describedby={describedBy('name', 'teacher-name-error')}
                  {...register('name')}
                />
                <FieldMessage id="teacher-name-error">{errors.name?.message}</FieldMessage>
              </Field>

              <Field data-invalid={!!errors.subject}>
                <FieldLabel htmlFor="teacher-subject">Subject</FieldLabel>
                <NativeSelect
                  id="teacher-subject"
                  className="w-full"
                  aria-required="true"
                  aria-invalid={!!errors.subject}
                  aria-describedby={describedBy('subject', 'teacher-subject-error')}
                  {...register('subject')}
                >
                  <NativeSelectOption value="" disabled>
                    Select a subject
                  </NativeSelectOption>
                  {SUBJECTS.map((subject) => (
                    <NativeSelectOption key={subject} value={subject}>
                      {subject}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                <FieldMessage id="teacher-subject-error">{errors.subject?.message}</FieldMessage>
              </Field>

              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="teacher-email">Email Address</FieldLabel>
                <Input
                  id="teacher-email"
                  type="email"
                  placeholder="Email address"
                  autoComplete="off"
                  aria-required="true"
                  aria-invalid={!!errors.email}
                  aria-describedby={describedBy('email', 'teacher-email-error')}
                  {...register('email')}
                />
                <FieldMessage id="teacher-email-error">{errors.email?.message}</FieldMessage>
              </Field>

              <Field data-invalid={!!errors.contactNumber}>
                <FieldLabel htmlFor="teacher-contact">Work Contact Number</FieldLabel>
                <Input
                  id="teacher-contact"
                  type="tel"
                  inputMode="numeric"
                  placeholder="Work contact number"
                  autoComplete="off"
                  aria-required="true"
                  aria-invalid={!!errors.contactNumber}
                  aria-describedby={describedBy('contactNumber', 'teacher-contact-error')}
                  {...register('contactNumber')}
                />
                <FieldMessage id="teacher-contact-error">
                  {errors.contactNumber?.message}
                </FieldMessage>
              </Field>
            </FieldGroup>
          </fieldset>
        </CardContent>
      </Card>

      <p role="status" className="sr-only">
        {pending ? 'Adding teacher…' : ''}
      </p>

      <div className="flex justify-end gap-2">
        <Button variant="outline" asChild>
          <Link to="/teachers">
            <ArrowLeftIcon aria-hidden="true" data-icon="inline-start" />
            Back
          </Link>
        </Button>
        <Button ref={submitRef} type="submit" disabled={pending}>
          {pending ? 'Adding…' : 'Add Teacher'}
        </Button>
      </div>

      {/* Unsaved changes: confirm before leaving (Back link, tabs, browser back). */}
      <UnsavedChangesGuard when={isDirty} title="Discard this teacher?" />
    </form>
  )
}
