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

/**
 * Keyboard-scrollable, labelled table for a list card. The primitive's own container would
 * scroll instead, so it is made overflow-visible and this wrapper scrolls on narrow screens.
 */
/**
 * Cell classes for a table that should fit a phone (375 px) without scrolling: tighter padding
 * and wrapping below `sm`, the usual single-line cells above.
 */
export const COMPACT_CELL = 'px-2 whitespace-normal break-words sm:px-3 sm:whitespace-nowrap'
const DEFAULT_CELL = 'px-3'

export function ListTable({
  label,
  columns,
  compact = false,
  children,
}: {
  label: string
  columns: readonly string[]
  /** Header cells use `COMPACT_CELL` (give the body cells the same). */
  compact?: boolean
  /** The body rows. */
  children: ReactNode
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="focus-visible:outline-ring overflow-x-auto rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 [&>[data-slot=table-container]]:overflow-visible"
    >
      <Table>
        <caption className="sr-only">{label}</caption>
        <ColumnHeaders columns={columns} cellClassName={compact ? COMPACT_CELL : DEFAULT_CELL} />
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  )
}

function ColumnHeaders({
  columns,
  cellClassName = DEFAULT_CELL,
}: {
  columns: readonly string[]
  cellClassName?: string
}) {
  return (
    <TableHeader>
      <TableRow className="bg-muted hover:bg-muted">
        {columns.map((column) => (
          <TableHead key={column} scope="col" className={cellClassName}>
            {column}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  )
}

const SKELETON_ROWS = 5

/**
 * Loading placeholder with the real columns (the first one is the narrow `#`). The placeholder
 * rows are hidden from assistive tech; the list card's status region announces loading instead.
 */
export function ListTableSkeleton({
  label,
  columns,
}: {
  label: string
  columns: readonly string[]
}) {
  return (
    <Table aria-busy="true" aria-label={label}>
      <ColumnHeaders columns={columns} />
      <TableBody aria-hidden="true">
        {Array.from({ length: SKELETON_ROWS }, (_, row) => (
          <TableRow key={row}>
            {columns.map((column, index) => (
              <TableCell key={column} className="px-3">
                <Skeleton
                  className={
                    index === 0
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
