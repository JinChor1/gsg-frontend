import type { ApiError } from '@/lib/api-client'

/**
 * Backend error templates for `POST /api/classes` (gsg-backend classes.service.ts and the
 * error handler's "<field>: <message>" for validation issues). The API only sends `{ error }`
 * text, so errors are told apart by these anchored patterns; anything else is a toast.
 */
const TEACHER_TAKEN = /^Teacher \S+ is already the form teacher of another class$/
const DUPLICATE_CLASS = /^Class .+ in .+ already exists$/
const UNKNOWN_TEACHER = /^No teacher with email \S+$/
const FIELD_ISSUE = /^(level|name|teacherEmail): (.+)$/s

export type CreateClassErrorKind =
  | { kind: 'teacherTaken' }
  | { kind: 'duplicateClass' }
  | { kind: 'unknownTeacher' }
  | { kind: 'invalidField'; field: 'level' | 'name' | 'teacherEmail'; message: string }
  | { kind: 'other' }

export function classifyCreateClassError({ status, message }: ApiError): CreateClassErrorKind {
  if (status === 409 && TEACHER_TAKEN.test(message)) return { kind: 'teacherTaken' }
  if (status === 409 && DUPLICATE_CLASS.test(message)) return { kind: 'duplicateClass' }
  if (status === 400 && UNKNOWN_TEACHER.test(message)) return { kind: 'unknownTeacher' }
  const issue = status === 400 ? FIELD_ISSUE.exec(message) : null
  if (issue) {
    return {
      kind: 'invalidField',
      field: issue[1] as 'level' | 'name' | 'teacherEmail',
      message: issue[2]!,
    }
  }
  return { kind: 'other' }
}
