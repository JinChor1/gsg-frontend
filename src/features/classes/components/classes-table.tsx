import { COMPACT_CELL, ListTable, ListTableSkeleton } from '@/components/common/list-table'
import { cn } from '@/lib/utils'
import { TableCell, TableRow } from '@/components/ui/table'
import type { SchoolClass } from '@/features/classes/schema'

const COLUMNS = ['#', 'Class Level', 'Class Name', 'Form Teacher'] as const

/**
 * Classes table (Figma 4-180). Four short columns: on a phone the cells wrap and tighten so
 * it fits without scrolling (the scroll region still catches very long names).
 */
export function ClassesTable({ classes }: { classes: SchoolClass[] }) {
  return (
    <ListTable label="Classes" columns={COLUMNS} compact>
      {classes.map((schoolClass, index) => (
        // Level + name is unique per class (DB constraint), so it is a stable key.
        <TableRow key={`${schoolClass.level}\u0000${schoolClass.name}`}>
          <TableCell className={cn(COMPACT_CELL, 'text-muted-foreground tabular-nums')}>
            {index + 1}
          </TableCell>
          <TableCell className={COMPACT_CELL}>{schoolClass.level}</TableCell>
          <TableCell className={COMPACT_CELL}>{schoolClass.name}</TableCell>
          <TableCell className={COMPACT_CELL}>{schoolClass.formTeacher.name}</TableCell>
        </TableRow>
      ))}
    </ListTable>
  )
}

export function ClassesTableSkeleton() {
  return <ListTableSkeleton label="Loading classes" columns={COLUMNS} />
}
