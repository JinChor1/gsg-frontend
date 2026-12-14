import { apiRequest } from '@/lib/api-client'
import type { CreateTeacherInput, Teacher, TeacherList } from '@/features/teachers/schema'

export const fetchTeachers = () => apiRequest<TeacherList>('/teachers')

export const createTeacher = (input: CreateTeacherInput) =>
  apiRequest<Teacher>('/teachers', { method: 'POST', body: input })
