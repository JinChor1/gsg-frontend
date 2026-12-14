import * as z from 'zod/mini'
import { displayTextField } from '@/lib/form-fields'

/** Class levels accepted by the backend, in display order (Figma "Fields" → Class Level). */
export const CLASS_LEVELS = [
  'Primary 1',
  'Primary 2',
  'Primary 3',
  'Primary 4',
  'Primary 5',
  'Primary 6',
] as const

export type ClassLevel = (typeof CLASS_LEVELS)[number]

/** Class as returned by the API (list item and POST response). */
export type SchoolClass = {
  level: string
  name: string
  formTeacher: { name: string }
}

/** `GET /api/classes` response body. */
export type ClassList = { data: SchoolClass[] }

const isClassLevel = (value: string): value is ClassLevel =>
  (CLASS_LEVELS as readonly string[]).includes(value)

const FORM_TEACHER_REQUIRED = 'Form teacher is required.'

/**
 * Add Class form. Mirrors the backend `createClassBody` rules; the parsed output is exactly
 * the POST body. `teacherEmail` is the chosen option's value (the teacher's email).
 */
export const createClassSchema = z.object({
  level: z
    .string()
    .check(
      z.minLength(1, { error: 'Class level is required.', abort: true }),
      z.refine(isClassLevel, 'Please select a class level from the list.'),
    ),
  name: displayTextField('Class name'),
  // `error` also covers a non-string value (e.g. a missing field), reported as required.
  teacherEmail: z.pipe(
    z
      .string({ error: FORM_TEACHER_REQUIRED })
      .check(
        z.trim(),
        z.toLowerCase(),
        z.minLength(1, { error: FORM_TEACHER_REQUIRED, abort: true }),
        z.maxLength(254, { error: 'Please select a form teacher from the list.', abort: true }),
      ),
    z.email('Please select a form teacher from the list.'),
  ),
})

export type CreateClassFormValues = z.input<typeof createClassSchema>
export type CreateClassInput = z.output<typeof createClassSchema>
