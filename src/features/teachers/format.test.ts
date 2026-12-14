import { formatContactNumber } from '@/features/teachers/format'

it.each([
  ['67363939', '6736 3939'],
  ['81234567', '8123 4567'],
  ['91234567', '9123 4567'],
])('formats the 8-digit number %p as %p', (input, expected) => {
  expect(formatContactNumber(input)).toBe(expected)
})

it.each(['', '1234', '6736393', '673639390', '6736 3939', '+6567363939', '6736abcd', ' 67363939'])(
  'returns the non-8-digit value %p unchanged',
  (input) => {
    expect(formatContactNumber(input)).toBe(input)
  },
)
