import { createTeacherSchema, SG_CONTACT_NUMBER, SUBJECTS } from '@/features/teachers/schema'

const valid = {
  name: 'Hannah Low',
  subject: 'Science',
  email: 'hannah@gmail.com',
  contactNumber: '67363939',
}

type Field = keyof typeof valid

/** Distinct error messages, grouped by field. */
const errorsFor = (input: Record<string, string>) => {
  const result = createTeacherSchema.safeParse(input)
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
  createTeacherSchema.parse({ ...valid, [field]: value })[field]

const expectOnlyError = (field: Field, value: string, message: string) =>
  expect(errorsFor({ ...valid, [field]: value })).toEqual({ [field]: [message] })

it('normalises a valid form into exactly the POST body', () => {
  expect(
    createTeacherSchema.parse({
      name: '  Hannah Low ',
      subject: 'Science',
      email: ' Hannah@Gmail.COM ',
      contactNumber: ' 6736 3939 ',
    }),
  ).toEqual({
    name: 'Hannah Low',
    subject: 'Science',
    email: 'hannah@gmail.com',
    contactNumber: '67363939',
  })
})

it('reports each required field with one distinct message', () => {
  expect(errorsFor({ name: '  ', subject: '', email: ' ', contactNumber: '' })).toEqual({
    name: ['Name is required.'],
    subject: ['Please select a subject.'],
    email: ['Email address is required.'],
    contactNumber: ['Work contact number is required.'],
  })
})

it('treats a missing field as invalid', () => {
  expect(createTeacherSchema.safeParse({ ...valid, name: undefined }).success).toBe(false)
})

describe('name', () => {
  it.each([
    ['Hannah Low', 'Hannah Low'],
    ['  Hannah Low  ', 'Hannah Low'],
    ['\tMary-Jane O’Neil\n', 'Mary-Jane O’Neil'],
    ['Tan Ah Kow 陈', 'Tan Ah Kow 陈'],
    ['a'.repeat(100), 'a'.repeat(100)],
    [`  ${'a'.repeat(100)}  `, 'a'.repeat(100)],
  ])('accepts %p as %p', (input, expected) => {
    expect(parseField('name', input)).toBe(expected)
  })

  it('NFC-normalises combining characters', () => {
    expect(parseField('name', 'Zoé')).toBe('Zoé')
  })

  it.each([
    ['', 'Name is required.'],
    ['   ', 'Name is required.'],
    ['ㅤ', 'Name is required.'],
    ['a'.repeat(101), 'Name must be at most 100 characters.'],
    ['Hannah\u0007', 'Name must not contain control or invisible characters.'],
    ['Han​nah', 'Name must not contain control or invisible characters.'],
  ])('rejects %p', (input, message) => {
    expectOnlyError('name', input, message)
  })
})

describe('subject', () => {
  it('lists the 9 subjects in Figma order', () => {
    expect(SUBJECTS).toEqual([
      'English Language',
      'Mother Tongue Language',
      'Mathematics',
      'Science',
      'Art',
      'Music',
      'Physical Education',
      'Social Studies',
      'Character and Citizenship Education',
    ])
  })

  it.each(SUBJECTS)('accepts %p', (subject) => {
    expect(parseField('subject', subject)).toBe(subject)
  })

  it.each(['', 'Chemistry', 'science', 'SCIENCE', ' Science', 'Art ', 'English'])(
    'rejects %p',
    (subject) => {
      expectOnlyError('subject', subject, 'Please select a subject.')
    },
  )
})

describe('email', () => {
  it.each([
    ['hannah@gmail.com', 'hannah@gmail.com'],
    ['Hannah@Gmail.com', 'hannah@gmail.com'],
    ['  HANNAH.LOW@SCHOOL.EDU.SG  ', 'hannah.low@school.edu.sg'],
    ['first.last+tag@sub.example.org', 'first.last+tag@sub.example.org'],
  ])('accepts %p as %p', (input, expected) => {
    expect(parseField('email', input)).toBe(expected)
  })

  it.each([
    ['', 'Email address is required.'],
    ['   ', 'Email address is required.'],
    ['teacher@gov', 'This email address is invalid.'],
    ['teacher', 'This email address is invalid.'],
    ['teacher@', 'This email address is invalid.'],
    ['@gmail.com', 'This email address is invalid.'],
    ['han nah@gmail.com', 'This email address is invalid.'],
    ['hannah@@gmail.com', 'This email address is invalid.'],
    [`${'a'.repeat(250)}@x.co`, 'Email address must be at most 254 characters.'],
  ])('rejects %p', (input, message) => {
    expectOnlyError('email', input, message)
  })
})

describe('contactNumber', () => {
  it.each([
    ['67363939', '67363939'],
    ['6736 3939', '67363939'],
    [' 6736  3939 ', '67363939'],
    ['8123 4567', '81234567'],
    ['91234567', '91234567'],
    ['6 7 3 6 3 9 3 9', '67363939'],
  ])('accepts %p as %p', (input, expected) => {
    expect(parseField('contactNumber', input)).toBe(expected)
  })

  it.each([
    ['', 'Work contact number is required.'],
    ['   ', 'Work contact number is required.'],
    ['67363', 'This work contact number is invalid.'],
    ['6736393', 'This work contact number is invalid.'],
    ['673639390', 'This work contact number is invalid.'],
    ['1234 5678', 'This work contact number is invalid.'],
    ['21234567', 'This work contact number is invalid.'],
    ['31234567', 'This work contact number is invalid.'],
    ['41234567', 'This work contact number is invalid.'],
    ['51234567', 'This work contact number is invalid.'],
    ['71234567', 'This work contact number is invalid.'],
    ['01234567', 'This work contact number is invalid.'],
    ['6736abcd', 'This work contact number is invalid.'],
    ['six7363939', 'This work contact number is invalid.'],
    ['6736-3939', 'This work contact number is invalid.'],
    ['+6567363939', 'This work contact number is invalid.'],
  ])('rejects %p', (input, message) => {
    expectOnlyError('contactNumber', input, message)
  })

  it('exports the backend regex for 8-digit numbers starting with 6, 8 or 9', () => {
    expect(SG_CONTACT_NUMBER.test('67363939')).toBe(true)
    expect(SG_CONTACT_NUMBER.test('6736 3939')).toBe(false)
  })
})

it.each(['', '   ', '\u3164'])('reports an empty or blank name exactly once (%p)', (name) => {
  const result = createTeacherSchema.safeParse({ ...valid, name })
  expect(result.success).toBe(false)
  expect(result.error?.issues.map((i) => i.message)).toEqual(['Name is required.'])
})
