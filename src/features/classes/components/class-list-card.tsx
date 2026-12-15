import type { UseQueryResult } from '@tanstack/react-query'
import { ListCard } from '@/components/common/list-card'
import { AddClassButton } from '@/features/classes/components/add-class-button'
import { ClassesTable, ClassesTableSkeleton } from '@/features/classes/components/classes-table'
import type { SchoolClass } from '@/features/classes/schema'

const renderTable = (classes: SchoolClass[]) => <ClassesTable classes={classes} />

/** Card holding the classes list in its loading / error / empty / filled states. */
export function ClassListCard({ query }: { query: UseQueryResult<SchoolClass[]> }) {
  return (
    <ListCard
      query={query}
      noun="classes"
      // Figma "Classes – Empty State"
      emptyText="There are no existing classes yet."
      emptyAction={<AddClassButton />}
      skeleton={<ClassesTableSkeleton />}
    >
      {renderTable}
    </ListCard>
  )
}
