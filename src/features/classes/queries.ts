import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createClass, fetchClasses } from '@/features/classes/api'
import type { ClassList } from '@/features/classes/schema'
import { teacherKeys } from '@/features/teachers/queries'
import type { TeacherList } from '@/features/teachers/schema'

export const classKeys = {
  all: ['classes'] as const,
  list: () => [...classKeys.all, 'list'] as const,
}

/** Query options for the list, shared by the hook and the route loader. */
export const classesListQuery = { queryKey: classKeys.list(), queryFn: fetchClasses }

// Hoisted so `select` keeps a stable reference and isn't re-run on every render.
const selectClasses = (list: ClassList) => list.data

export const useClasses = () => useQuery({ ...classesListQuery, select: selectClasses })

export const useCreateClass = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createClass,
    onSuccess: (created, input) => {
      // Show the new row immediately (the API lists in insertion order), then confirm with a refetch.
      queryClient.setQueryData<ClassList>(
        classKeys.list(),
        (old) => old && { data: [...old.data, created] },
      )
      // The chosen teacher is no longer available: drop it from the cache now and mark the list
      // stale without refetching (nothing shows it until the next Add Class visit). The teachers
      // list itself doesn't change when a class is created.
      const email = input.teacherEmail.toLowerCase()
      queryClient.setQueryData<TeacherList>(
        teacherKeys.available(),
        (old) => old && { data: old.data.filter((t) => t.email.toLowerCase() !== email) },
      )
      void queryClient.invalidateQueries({
        queryKey: teacherKeys.available(),
        refetchType: 'none',
      })
      // Only the classes refetch is awaited (keeps the mutation pending until the list is fresh).
      return queryClient.invalidateQueries({ queryKey: classKeys.all })
    },
  })
}
