import { formTeacherOptions } from '@/features/classes/form-teacher-options'

const teacher = (name: string, email: string) => ({
  name,
  email,
  subject: 'Science',
  contactNumber: '67363939',
})

it('labels each option with the teacher name and values it with the email, in API order', () => {
  expect(formTeacherOptions([teacher('Mary', 'mary@x.com'), teacher('Ken', 'ken@x.com')])).toEqual([
    { value: 'mary@x.com', label: 'Mary' },
    { value: 'ken@x.com', label: 'Ken' },
  ])
})

it('adds the email to names shared by several teachers, ignoring case', () => {
  expect(
    formTeacherOptions([
      teacher('Mary', 'mary@x.com'),
      teacher('Ken', 'ken@x.com'),
      teacher('mary', 'mary.tan@x.com'),
    ]),
  ).toEqual([
    { value: 'mary@x.com', label: 'Mary (mary@x.com)' },
    { value: 'ken@x.com', label: 'Ken' },
    { value: 'mary.tan@x.com', label: 'mary (mary.tan@x.com)' },
  ])
})

it('returns no options for no teachers', () => {
  expect(formTeacherOptions([])).toEqual([])
})
