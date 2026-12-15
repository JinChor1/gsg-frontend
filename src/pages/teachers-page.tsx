import { PageHeader } from '@/components/layout/page-header'
import { AddTeacherButton } from '@/features/teachers/components/add-teacher-button'
import { TeacherListCard } from '@/features/teachers/components/teacher-list-card'
import { useTeachers } from '@/features/teachers/queries'
import { showHeaderAddButton } from '@/lib/list-state'

/** Teachers list (Figma 6-1114 "Teachers – Filled State" and "Teachers – Empty State"). */
export function Component() {
  const teachers = useTeachers()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Teachers" action={showHeaderAddButton(teachers) && <AddTeacherButton />} />
      <TeacherListCard query={teachers} />
    </div>
  )
}
