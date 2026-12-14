import { PlusIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

// Warm the Add Teacher route chunk on intent (hover/focus/touch) so navigation feels instant.
// Same specifier as the lazy route, so the bundler resolves it to the same chunk. A failed
// prefetch is ignored: the router retries the import on navigation.
const prefetchAddTeacherPage = () => {
  import('@/pages/add-teacher-page').catch(() => {})
}

/** "+ Add Teacher" primary button linking to the Add Teacher page (Figma 6-1114 / empty state). */
export function AddTeacherButton() {
  return (
    <Button asChild>
      <Link
        to="/teachers/new"
        onMouseEnter={prefetchAddTeacherPage}
        onFocus={prefetchAddTeacherPage}
        onTouchStart={prefetchAddTeacherPage}
      >
        <PlusIcon aria-hidden="true" data-icon="inline-start" />
        Add Teacher
      </Link>
    </Button>
  )
}
