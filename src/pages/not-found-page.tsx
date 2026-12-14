import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/page-header'

export function Component() {
  return (
    <div className="space-y-2">
      <PageHeader title="Page not found" />
      <Link to="/" className="text-sm underline">
        Back to home
      </Link>
    </div>
  )
}
