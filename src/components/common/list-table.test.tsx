import { render, screen, within } from '@testing-library/react'
import { ListTable, ListTableSkeleton } from '@/components/common/list-table'
import { TableCell, TableRow } from '@/components/ui/table'

const COLUMNS = ['#', 'Name', 'Email'] as const

it('wraps a captioned table in a focusable, labelled scroll region', () => {
  render(
    <ListTable label="Teachers" columns={COLUMNS}>
      <TableRow>
        <TableCell>1</TableCell>
        <TableCell>Mary</TableCell>
        <TableCell>mary@gmail.com</TableCell>
      </TableRow>
    </ListTable>,
  )

  const region = screen.getByRole('region', { name: 'Teachers' })
  expect(region).toHaveAttribute('tabindex', '0')
  const table = within(region).getByRole('table', { name: 'Teachers' })
  expect(table.querySelector('caption')).toHaveTextContent('Teachers')
  const headers = within(table).getAllByRole('columnheader')
  expect(headers.map((th) => th.textContent)).toEqual([...COLUMNS])
  for (const th of headers) expect(th).toHaveAttribute('scope', 'col')
  expect(within(table).getAllByRole('row')).toHaveLength(2)
  expect(within(table).getByRole('cell', { name: 'Mary' })).toBeInTheDocument()
})

it('renders a busy skeleton with the real headers and hidden placeholder rows', () => {
  render(<ListTableSkeleton label="Loading teachers" columns={COLUMNS} />)

  const table = screen.getByRole('table', { name: 'Loading teachers' })
  expect(table).toHaveAttribute('aria-busy', 'true')
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((th) => th.textContent),
  ).toEqual([...COLUMNS])
  // Only the header row is exposed; the 5 placeholder rows are aria-hidden.
  expect(within(table).getAllByRole('row')).toHaveLength(1)
  const rows = table.querySelectorAll('tbody tr')
  expect(rows).toHaveLength(5)
  for (const row of rows) expect(row.querySelectorAll('td')).toHaveLength(COLUMNS.length)
  expect(screen.queryByRole('region')).not.toBeInTheDocument()
})
