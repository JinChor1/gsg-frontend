import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatContactNumber } from '@/features/teachers/format'
import type { Teacher } from '@/features/teachers/schema'

const COLUMNS = ['#', 'Name', 'Subject', 'Email', 'Work Contact'] as const

/**
 * Keyboard-scrollable region around the table. The primitive's own container would scroll
 * instead, so it is made overflow-visible and this wrapper scrolls on narrow screens.
 */
function ScrollRegion({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="focus-visible:outline-ring overflow-x-auto rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 [&>[data-slot=table-container]]:overflow-visible"
    >
      {children}
    </div>
  )
}

function TeachersTableHeader() {
  return (
    <TableHeader>
      <TableRow className="bg-muted hover:bg-muted">
        {COLUMNS.map((column) => (
          <TableHead key={column} scope="col" className="px-3">
            {column}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  )
}

/** Teachers table (Figma 6-1114). Scrolls horizontally on narrow screens. */
export function TeachersTable({ teachers }: { teachers: Teacher[] }) {
  return (
    <ScrollRegion label="Teachers">
      <Table>
        <caption className="sr-only">Teachers</caption>
        <TeachersTableHeader />
        <TableBody>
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
        </TableBody>
      </Table>
    </ScrollRegion>
  )
}

const SKELETON_ROWS = 5

/**
 * Loading placeholder with the real columns. The placeholder rows are hidden from assistive
 * tech; the list card's status region announces "Loading teachers…" instead.
 */
export function TeachersTableSkeleton() {
  return (
    <Table aria-busy="true" aria-label="Loading teachers">
      <TeachersTableHeader />
      <TableBody aria-hidden="true">
        {Array.from({ length: SKELETON_ROWS }, (_, row) => (
          <TableRow key={row}>
            {COLUMNS.map((column) => (
              <TableCell key={column} className="px-3">
                <Skeleton
                  className={
                    column === '#'
                      ? 'h-4 w-4 motion-reduce:animate-none'
                      : 'h-4 w-24 motion-reduce:animate-none'
                  }
                />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
