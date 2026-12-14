import { PageHeader } from '@/components/layout/page-header'
import { AddClassForm } from '@/features/classes/components/add-class-form'

/** Add Class page (Figma 6-997). */
export function Component() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Add Class" />
      <AddClassForm />
    </div>
  )
}
