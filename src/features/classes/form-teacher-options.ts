import type { Teacher } from '@/features/teachers/schema'

export type FormTeacherOption = { value: string; label: string }

/**
 * Form Teacher select options: labelled by name, valued by email (sent as `teacherEmail`).
 * Names aren't unique, so a name shared by several teachers (ignoring case) gets the email
 * appended, e.g. "Mary (mary@x.com)".
 */
export function formTeacherOptions(teachers: Teacher[]): FormTeacherOption[] {
  const counts = new Map<string, number>()
  const keyOf = (teacher: Teacher) => teacher.name.toLocaleLowerCase()
  for (const teacher of teachers) counts.set(keyOf(teacher), (counts.get(keyOf(teacher)) ?? 0) + 1)
  return teachers.map((teacher) => ({
    value: teacher.email,
    label: counts.get(keyOf(teacher))! > 1 ? `${teacher.name} (${teacher.email})` : teacher.name,
  }))
}
