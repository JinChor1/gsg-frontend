import { CLASS_LEVELS, createClassSchema } from '@/features/classes/schema'

const valid = { level: 'Primary 1', name: 'Class 1A', teacherEmail: 'mary@gmail.com' }

type Field = keyof typeof valid

/** Distinct error messages, grouped by field. */
const errorsFor = (input: Record<string, unknown>) => {
  const result = createClassSchema.safeParse(input)
  if (result.success) return {}
  const errors: Partial<Record<string, string[]>> = {}
  for (const issue of result.error.issues) {
    const key = String(issue.path[0])
    const messages = (errors[key] ??= [])
    if (!messages.includes(issue.message)) messages.push(issue.message)
  }
  return errors
}

const parseField = (field: Field, value: string) =>
  createClassSchema.parse({ ...valid, [field]: value })[field]

const expectOnlyError = (field: Field, value: unknown, message: string) =>
  expect(errorsFor({ ...valid, [field]: value })).toEqual({ [field]: [message] })

it('normalises a valid form into exactly the POST body', () => {
  expect(
    createClassSchema.parse({
      level: 'Primary 1',
      name: '  Class 1A ',
      teacherEmail: ' Mary@Gmail.com ',
    }),
  ).toStrictEqual(valid)
})

it('reports each required field with one distinct message', () => {
  expect(errorsFor({ level: '', name: '  ', teacherEmail: '' })).toEqual({
    level: ['Class level is required.'],
    name: ['Class name is required.'],
    teacherEmail: ['Form teacher is required.'],
  })
})

it('reports a missing form teacher (disabled select) as required', () => {
  expectOnlyError('teacherEmail', undefined, 'Form teacher is required.')
})

describe('level', () => {
  it('lists Primary 1 to Primary 6 in order', () => {
    expect(CLASS_LEVELS).toEqual([
      'Primary 1',
      'Primary 2',
      'Primary 3',
      'Primary 4',
      'Primary 5',
      'Primary 6',
    ])
  })

  it.each(CLASS_LEVELS)('accepts %p', (level) => {
    expect(parseField('level', level)).toBe(level)
  })

  it.each(['Primary 7', 'primary 1', ' Primary 1', 'Secondary 1'])('rejects %p', (level) => {
    expectOnlyError('level', level, 'Please select a class level from the list.')
  })
})

describe('name', () => {
  it.each([
    ['Class 1A', 'Class 1A'],
    ['  Class 1A  ', 'Class 1A'],
    ['a'.repeat(100), 'a'.repeat(100)],
  ])('accepts %p as %p', (input, expected) => {
    expect(parseField('name', input)).toBe(expected)
  })

  it('NFC-normalises combining characters', () => {
    expect(parseField('name', 'Classé')).toBe('Classé')
  })

  it.each([
    ['', 'Class name is required.'],
    ['   ', 'Class name is required.'],
    ['ㅤ', 'Class name is required.'],
    ['a'.repeat(101), 'Class name must be at most 100 characters.'],
    ['Class\u00071A', 'Class name must not contain control or invisible characters.'],
    ['Class​1A', 'Class name must not contain control or invisible characters.'],
  ])('rejects %p', (input, message) => {
    expectOnlyError('name', input, message)
  })
})

describe('teacherEmail', () => {
  it.each(['mary', 'mary@', `${'a'.repeat(250)}@x.co`])('rejects %p', (email) => {
    expectOnlyError('teacherEmail', email, 'Please select a form teacher from the list.')
  })
})
