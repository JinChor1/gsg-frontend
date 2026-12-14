// zod/mini (same package) is tree-shakable: measured ~17 KB gz smaller than classic zod on this route.
import * as z from 'zod/mini'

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

// Mirrors gsg-backend `displayText()`: no control/invisible chars, at least one visible char.
const NO_CONTROL_OR_INVISIBLE = /^[^\p{Cc}\p{Cf}]*$/u
const HAS_VISIBLE_CHARACTER = /[^\s\u115F\u1160\u3164\uFFA0\u2800]/u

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
  name: z.string().check(
    z.trim(),
    z.normalize('NFC'),
    z.minLength(1, { error: 'Name is required.', abort: true }),
    z.maxLength(100, { error: 'Name must be at most 100 characters.', abort: true }),
    z.regex(NO_CONTROL_OR_INVISIBLE, {
      error: 'Name must not contain control or invisible characters.',
      abort: true,
    }),
    z.regex(HAS_VISIBLE_CHARACTER, 'Name is required.'),
  ),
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
