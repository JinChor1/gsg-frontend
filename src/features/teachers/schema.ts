import * as z from 'zod/mini'
import { displayTextField } from '@/lib/form-fields'

/** Fixed subject list from the Figma "Documentation" note, in display order. */
export const SUBJECTS = [
  'English Language',
  'Mother Tongue Language',
  'Mathematics',
  'Science',
  'Art',
  'Music',
  'Physical Education',
  'Social Studies',
  'Character and Citizenship Education',
] as const

export type Subject = (typeof SUBJECTS)[number]

/** Teacher as returned by the API (list item and POST response). */
export type Teacher = {
  name: string
  subject: string
  email: string
  contactNumber: string
}

/** `GET /api/teachers` response body. */
export type TeacherList = { data: Teacher[] }

/** Singapore number: 8 digits starting with 6, 8 or 9 (same regex as the backend). */
export const SG_CONTACT_NUMBER = /^[689]\d{7}$/

const isSubject = (value: string): value is Subject =>
  (SUBJECTS as readonly string[]).includes(value)

/**
 * Add Teacher form. Mirrors the backend `createTeacherBody` rules; the parsed
 * output is exactly the POST body (trimmed name, lower-cased email, digits-only contact).
 * `.overwrite()` keeps input and output types identical (plain strings) for RHF.
 */
export const createTeacherSchema = z.object({
  name: displayTextField('Name'),
  subject: z.string().check(z.refine(isSubject, 'Please select a subject.')),
  email: z.pipe(
    z
      .string()
      .check(
        z.trim(),
        z.toLowerCase(),
        z.minLength(1, { error: 'Email address is required.', abort: true }),
        z.maxLength(254, { error: 'Email address must be at most 254 characters.', abort: true }),
      ),
    z.email('This email address is invalid.'),
  ),
  contactNumber: z.string().check(
    z.overwrite((value) => value.replace(/\s+/g, '')),
    z.minLength(1, { error: 'Work contact number is required.', abort: true }),
    z.regex(SG_CONTACT_NUMBER, 'This work contact number is invalid.'),
  ),
})

export type CreateTeacherFormValues = z.input<typeof createTeacherSchema>
export type CreateTeacherInput = z.output<typeof createTeacherSchema>
