import { PageHeader } from '@/components/layout/page-header'
import { AddTeacherForm } from '@/features/teachers/components/add-teacher-form'

/** Add Teacher page (Figma 6-1512). */
export function Component() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Add Teacher" />
      <AddTeacherForm />
    </div>
  )
}
