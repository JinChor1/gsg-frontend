import { displayTextField } from '@/lib/form-fields'

const field = displayTextField('Class name')

const errorsFor = (value: unknown) => {
  const result = field.safeParse(value)
  return result.success ? [] : result.error.issues.map((issue) => issue.message)
}

it.each([
  ['Class 1A', 'Class 1A'],
  ['  Class 1A\t', 'Class 1A'],
  ['a'.repeat(100), 'a'.repeat(100)],
  ['  ' + 'a'.repeat(100) + '  ', 'a'.repeat(100)],
  ['Café', 'Café'],
  ['李老师', '李老师'],
])('accepts %p as %p (trimmed, NFC)', (input, output) => {
  expect(field.parse(input)).toBe(output)
})

it.each([
  ['', 'Class name is required.'],
  ['   ', 'Class name is required.'],
  ['ㅤ', 'Class name is required.'],
  ['⠀ ᅟ', 'Class name is required.'],
  ['a'.repeat(101), 'Class name must be at most 100 characters.'],
  ['Class\u00001A', 'Class name must not contain control or invisible characters.'],
  ['Class\n1A', 'Class name must not contain control or invisible characters.'],
  ['Class​1A', 'Class name must not contain control or invisible characters.'],
  ['‮Class', 'Class name must not contain control or invisible characters.'],
])('rejects %p with exactly one message', (input, message) => {
  expect(errorsFor(input)).toEqual([message])
})

it('uses the given label in every message', () => {
  const teacherName = displayTextField('Teacher name')
  const messages = ['', 'a'.repeat(101), 'a\u0007'].map((value) => {
    const result = teacherName.safeParse(value)
    return result.success ? '' : result.error.issues[0]!.message
  })
  expect(messages).toEqual([
    'Teacher name is required.',
    'Teacher name must be at most 100 characters.',
    'Teacher name must not contain control or invisible characters.',
  ])
})

it('rejects a non-string', () => {
  expect(field.safeParse(undefined).success).toBe(false)
  expect(field.safeParse(42).success).toBe(false)
})
