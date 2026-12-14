import { apiRequest } from '@/lib/api-client'
import type { ClassList, CreateClassInput, SchoolClass } from '@/features/classes/schema'

export const fetchClasses = () => apiRequest<ClassList>('/classes')

export const createClass = (input: CreateClassInput) =>
  apiRequest<SchoolClass>('/classes', { method: 'POST', body: input })
