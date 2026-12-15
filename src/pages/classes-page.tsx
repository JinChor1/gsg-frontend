import { PageHeader } from '@/components/layout/page-header'
import { AddClassButton } from '@/features/classes/components/add-class-button'
import { ClassListCard } from '@/features/classes/components/class-list-card'
import { useClasses } from '@/features/classes/queries'
import { showHeaderAddButton } from '@/lib/list-state'

/** Classes list (Figma 4-180 "Classes – Filled State" and "Classes – Empty State"). */
export function Component() {
  const classes = useClasses()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Classes" action={showHeaderAddButton(classes) && <AddClassButton />} />
      <ClassListCard query={classes} />
    </div>
  )
}
