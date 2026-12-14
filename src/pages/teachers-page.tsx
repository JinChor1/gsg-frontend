import { PageHeader } from '@/components/layout/page-header'
import { AddTeacherButton } from '@/features/teachers/components/add-teacher-button'
import { TeacherListCard } from '@/features/teachers/components/teacher-list-card'
import { isListUnavailable } from '@/features/teachers/list-state'
import { useTeachers } from '@/features/teachers/queries'

/** Teachers list (Figma 6-1114 "Teachers – Filled State" and "Teachers – Empty State"). */
export function Component() {
  const teachers = useTeachers()
  // The empty state has its own centred button, so the header one is hidden there. It is
  // also hidden while the first load is pending, to avoid flashing in and out.
  const showAddButton = teachers.data ? teachers.data.length > 0 : isListUnavailable(teachers)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Teachers" action={showAddButton && <AddTeacherButton />} />
      <TeacherListCard query={teachers} />
    </div>
  )
}
