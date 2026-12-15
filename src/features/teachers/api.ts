import { apiRequest } from '@/lib/api-client'
import type { CreateTeacherInput, Teacher, TeacherList } from '@/features/teachers/schema'

export const fetchTeachers = () => apiRequest<TeacherList>('/teachers')

/** Teachers who are not yet the form teacher of a class (Add Class "Form Teacher" options). */
export const fetchAvailableTeachers = () => apiRequest<TeacherList>('/teachers?available=true')

export const createTeacher = (input: CreateTeacherInput) =>
  apiRequest<Teacher>('/teachers', { method: 'POST', body: input })
