import { classifyCreateClassError } from '@/features/classes/create-class-errors'
import { ApiError } from '@/lib/api-client'

const classify = (status: number, message: string) =>
  classifyCreateClassError(new ApiError(status, message))

// Exact gsg-backend wording (classes.service.ts / error-handler.ts). If the backend changes a
// template, this fails loudly instead of the UI silently falling back to a toast.
it.each([
  [
    409,
    'Teacher teachermary@gmail.com is already the form teacher of another class',
    'teacherTaken',
  ],
  [409, 'Class Class 1A in Primary 1 already exists', 'duplicateClass'],
  [400, 'No teacher with email teachermary@gmail.com', 'unknownTeacher'],
])('recognises the backend %i %p', (status, message, kind) => {
  expect(classify(status, message)).toEqual({ kind })
})

it.each([
  ['level: Must be one of Primary 1, Primary 2', 'level', 'Must be one of Primary 1, Primary 2'],
  ['name: Must not be empty', 'name', 'Must not be empty'],
  ['teacherEmail: Invalid email address', 'teacherEmail', 'Invalid email address'],
])('routes the validation 400 %p to its field', (message, field, text) => {
  expect(classify(400, message)).toEqual({ kind: 'invalidField', field, message: text })
})

it.each([
  [409, 'Class 1A already exists'],
  [409, 'Teacher mary@x.com is already the form teacher of another class!'],
  [409, 'Something about a form teacher'],
  [400, 'No teacher with email '],
  [400, 'Request body must be a JSON object'],
  [400, 'subject: Required'],
  [500, 'Class Class 1A in Primary 1 already exists'],
  [500, 'name: Must not be empty'],
])('treats %i %p as other (toast)', (status, message) => {
  expect(classify(status, message)).toEqual({ kind: 'other' })
})
