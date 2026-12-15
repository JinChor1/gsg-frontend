import { useQueryClient } from '@tanstack/react-query'
import { AddLinkButton } from '@/components/common/add-link-button'
import { availableTeachersQuery } from '@/features/teachers/queries'

// Same specifier as the lazy route, so the bundler resolves it to the same chunk. A failed
// prefetch is ignored: the router retries the import on navigation.
const prefetchAddClassPage = () => {
  import('@/pages/add-class-page').catch(() => {})
}

/** "+ Add Class" primary button linking to the Add Class page (Figma 4-180 / empty state). */
export function AddClassButton() {
  const queryClient = useQueryClient()
  // On intent, warm both the form chunk and its Form Teacher options (a no-op while fresh).
  const prefetch = () => {
    prefetchAddClassPage()
    void queryClient.prefetchQuery(availableTeachersQuery)
  }
  return (
    <AddLinkButton to="/classes/new" prefetch={prefetch}>
      Add Class
    </AddLinkButton>
  )
}
