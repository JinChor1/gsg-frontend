import { AddLinkButton } from '@/components/common/add-link-button'

// Same specifier as the lazy route, so the bundler resolves it to the same chunk. A failed
// prefetch is ignored: the router retries the import on navigation.
const prefetchAddTeacherPage = () => {
  import('@/pages/add-teacher-page').catch(() => {})
}

/** "+ Add Teacher" primary button linking to the Add Teacher page (Figma 6-1114 / empty state). */
export function AddTeacherButton() {
  return (
    <AddLinkButton to="/teachers/new" prefetch={prefetchAddTeacherPage}>
      Add Teacher
    </AddLinkButton>
  )
}
