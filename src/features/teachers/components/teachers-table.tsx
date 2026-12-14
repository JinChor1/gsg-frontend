import { ListTable, ListTableSkeleton } from '@/components/common/list-table'
import { TableCell, TableRow } from '@/components/ui/table'
import { formatContactNumber } from '@/features/teachers/format'
import type { Teacher } from '@/features/teachers/schema'

const COLUMNS = ['#', 'Name', 'Subject', 'Email', 'Work Contact'] as const

/** Teachers table (Figma 6-1114). Scrolls horizontally on narrow screens. */
export function TeachersTable({ teachers }: { teachers: Teacher[] }) {
  return (
    <ListTable label="Teachers" columns={COLUMNS}>
      {teachers.map((teacher, index) => (
        // Email is unique per teacher (DB constraint), so it is a stable key.
        <TableRow key={teacher.email}>
          <TableCell className="text-muted-foreground px-3 tabular-nums">{index + 1}</TableCell>
          <TableCell className="px-3">{teacher.name}</TableCell>
          <TableCell className="px-3">{teacher.subject}</TableCell>
          <TableCell className="px-3">{teacher.email}</TableCell>
          <TableCell className="px-3 tabular-nums">
            {formatContactNumber(teacher.contactNumber)}
          </TableCell>
        </TableRow>
      ))}
    </ListTable>
  )
}

export function TeachersTableSkeleton() {
  return <ListTableSkeleton label="Loading teachers" columns={COLUMNS} />
}
