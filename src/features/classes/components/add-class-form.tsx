import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeftIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { FieldMessage } from '@/components/common/field-message'
import { UnsavedChangesGuard } from '@/components/common/unsaved-changes-guard'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { FormTeacherSelect } from '@/features/classes/components/form-teacher-select'
import { classifyCreateClassError } from '@/features/classes/create-class-errors'
import { useCreateClass } from '@/features/classes/queries'
import {
  CLASS_LEVELS,
  createClassSchema,
  type CreateClassFormValues,
  type CreateClassInput,
} from '@/features/classes/schema'
import { useAvailableTeachers } from '@/features/teachers/queries'
import { useGuardedSubmit } from '@/hooks/use-guarded-submit'
import { ApiError } from '@/lib/api-client'
import { SAVED_NAV_STATE } from '@/lib/nav-state'

const DEFAULT_VALUES: CreateClassFormValues = { level: '', name: '', teacherEmail: '' }

const GENERIC_ERROR = 'Could not add the class. Please try again.'
const UNKNOWN_TEACHER = 'This teacher no longer exists. Choose another teacher.'

type FocusTarget = keyof CreateClassFormValues | 'submit'

/** Add Class form (Figma 6-997 and its "Fields" option lists). */
export function AddClassForm() {
  const navigate = useNavigate()
  const createClass = useCreateClass()
  const availableTeachers = useAvailableTeachers()
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    getFieldState,
    setFocus,
    setValue,
    formState: { errors, isDirty },
  } = useForm<CreateClassFormValues, unknown, CreateClassInput>({
    resolver: zodResolver(createClassSchema),
    defaultValues: DEFAULT_VALUES,
    // Errors appear on submit (focus goes to the first invalid field), then update as the
    // user types. No validation on blur, so the layout can't shift under a click on Submit.
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  })
  const submitRef = useRef<HTMLButtonElement>(null)
  const addTeacherLinkRef = useRef<HTMLAnchorElement>(null)
  // Where focus goes after a failed submit. The fieldset is disabled while pending, so it is
  // applied once pending clears; each request is a new object, applied once.
  const [focusRequest, setFocusRequest] = useState<{ target: FocusTarget } | null>(null)
  const appliedFocusRequest = useRef<object | null>(null)
  const setFocusTarget = (target: FocusTarget) => setFocusRequest({ target })

  // One pending flag: the request is in flight (see AddTeacherForm).
  const pending = createClass.isPending
  const noTeacherOptions = availableTeachers.data?.length === 0

  useEffect(() => {
    if (pending || !focusRequest || appliedFocusRequest.current === focusRequest) return
    appliedFocusRequest.current = focusRequest
    const { target } = focusRequest
    if (target === 'submit') submitRef.current?.focus()
    // A disabled select can't take focus: the "Add a teacher" link carries its error instead.
    else if (target === 'teacherEmail' && noTeacherOptions) addTeacherLinkRef.current?.focus()
    else setFocus(target)
  }, [pending, focusRequest, noTeacherOptions, setFocus])

  const teacherName = (email: string) =>
    availableTeachers.data?.find((t) => t.email.toLowerCase() === email.toLowerCase())?.name

  const submit = handleSubmit(
    async (values) => {
      try {
        await createClass.mutateAsync(values)
      } catch (error) {
        const result = error instanceof ApiError ? classifyCreateClassError(error) : undefined
        switch (result?.kind) {
          case 'duplicateClass':
            setError('name', {
              type: 'server',
              message: `A class with this name already exists in ${values.level}.`,
            })
            setFocusTarget('name')
            return
          case 'teacherTaken':
          case 'unknownTeacher': {
            const name = teacherName(values.teacherEmail)
            const message =
              result.kind === 'unknownTeacher'
                ? UNKNOWN_TEACHER
                : `${name ?? 'This teacher'} is already the form teacher of another class. Choose another teacher.`
            // The teacher was taken (or removed) meanwhile: clear the choice before the refreshed
            // options drop it, so the select can't silently jump to another teacher.
            setValue('teacherEmail', '')
            setError('teacherEmail', { type: 'server', message })
            // Focus once the options are fresh: if none are left, the link takes focus.
            await availableTeachers.refetch()
            setFocusTarget('teacherEmail')
            return
          }
          case 'invalidField':
            setError(result.field, { type: 'server', message: result.message })
            setFocusTarget(result.field)
            return
          default:
            toast.error(error instanceof ApiError ? error.message : GENERIC_ERROR)
            setFocusTarget('submit')
            return
        }
      }
      toast.success('Class added')
      // The state tells the unsaved-changes guard that this navigation is the successful exit;
      // `replace` keeps the finished form out of history (browser Back doesn't reopen it).
      await navigate('/classes', { state: SAVED_NAV_STATE, replace: true })
    },
    (invalid) => {
      // Only the Form Teacher is invalid and its select is disabled (no teachers): focus the
      // link instead, which reads the error as its description.
      if (invalid.teacherEmail && !invalid.level && !invalid.name && noTeacherOptions) {
        setFocusTarget('teacherEmail')
      }
    },
  )

  const onSubmit = useGuardedSubmit(submit)

  const describedBy = (field: keyof CreateClassFormValues, id: string) =>
    errors[field] ? id : undefined

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-busy={pending}
      aria-label="Add Class"
      className="flex flex-col gap-4"
    >
      <Card>
        <CardContent>
          <fieldset disabled={pending} className="min-w-0">
            <FieldGroup className="gap-4 md:max-w-1/2">
              <Field data-invalid={!!errors.level}>
                <FieldLabel htmlFor="class-level">Class Level</FieldLabel>
                <NativeSelect
                  id="class-level"
                  className="w-full"
                  aria-required="true"
                  aria-invalid={!!errors.level}
                  aria-describedby={describedBy('level', 'class-level-error')}
                  {...register('level', {
                    // A duplicate-class error depends on the level too: clear it on change.
                    onChange: () => {
                      if (getFieldState('name').error?.type === 'server') clearErrors('name')
                    },
                  })}
                >
                  <NativeSelectOption value="" disabled>
                    Select a level
                  </NativeSelectOption>
                  {CLASS_LEVELS.map((level) => (
                    <NativeSelectOption key={level} value={level}>
                      {level}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                <FieldMessage id="class-level-error">{errors.level?.message}</FieldMessage>
              </Field>

              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="class-name">Class Name</FieldLabel>
                <Input
                  id="class-name"
                  placeholder="Class Name"
                  autoComplete="off"
                  aria-required="true"
                  aria-invalid={!!errors.name}
                  aria-describedby={describedBy('name', 'class-name-error')}
                  {...register('name')}
                />
                <FieldMessage id="class-name-error">{errors.name?.message}</FieldMessage>
              </Field>

              <FormTeacherSelect
                query={availableTeachers}
                registration={register('teacherEmail')}
                error={errors.teacherEmail?.message}
                addTeacherLinkRef={addTeacherLinkRef}
              />
            </FieldGroup>
          </fieldset>
        </CardContent>
      </Card>

      <p role="status" className="sr-only">
        {pending ? 'Adding class…' : ''}
      </p>

      <div className="flex justify-end gap-2">
        <Button variant="outline" asChild>
          <Link to="/classes">
            <ArrowLeftIcon aria-hidden="true" data-icon="inline-start" />
            Back
          </Link>
        </Button>
        <Button ref={submitRef} type="submit" disabled={pending}>
          {pending ? 'Adding…' : 'Add Class'}
        </Button>
      </div>

      {/* Unsaved changes: confirm before leaving (Back, tabs, "Add a teacher", browser back). */}
      <UnsavedChangesGuard when={isDirty} title="Discard this class?" />
    </form>
  )
}
