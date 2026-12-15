import type { UseQueryResult } from '@tanstack/react-query'
import { ListCard } from '@/components/common/list-card'
import { AddTeacherButton } from '@/features/teachers/components/add-teacher-button'
import { TeachersTable, TeachersTableSkeleton } from '@/features/teachers/components/teachers-table'
import type { Teacher } from '@/features/teachers/schema'

const renderTable = (teachers: Teacher[]) => <TeachersTable teachers={teachers} />

/** Card holding the teachers list in its loading / error / empty / filled states. */
export function TeacherListCard({ query }: { query: UseQueryResult<Teacher[]> }) {
  return (
    <ListCard
      query={query}
      noun="teachers"
      // Figma "Teachers – Empty State"
      emptyText="There are no existing teachers yet."
      emptyAction={<AddTeacherButton />}
      skeleton={<TeachersTableSkeleton />}
    >
      {renderTable}
    </ListCard>
  )
}
