import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createTeacher, fetchTeachers } from '@/features/teachers/api'
import type { TeacherList } from '@/features/teachers/schema'

export const teacherKeys = {
  all: ['teachers'] as const,
  list: () => [...teacherKeys.all, 'list'] as const,
}

/** Query options for the list, shared by the hook and the route loader. */
export const teachersListQuery = { queryKey: teacherKeys.list(), queryFn: fetchTeachers }

// Hoisted so `select` keeps a stable reference and isn't re-run on every render.
const selectTeachers = (list: TeacherList) => list.data

export const useTeachers = () => useQuery({ ...teachersListQuery, select: selectTeachers })

export const useCreateTeacher = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createTeacher,
    onSuccess: (created) => {
      // Show the new row immediately (the API lists in insertion order), then confirm with a refetch.
      queryClient.setQueryData<TeacherList>(
        teacherKeys.list(),
        (old) => old && { data: [...old.data, created] },
      )
      return queryClient.invalidateQueries({ queryKey: teacherKeys.all })
    },
  })
}
