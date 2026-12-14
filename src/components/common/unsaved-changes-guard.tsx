import { useBlocker } from 'react-router'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { SAVED_NAV_STATE } from '@/lib/nav-state'

type Props = {
  /** Block in-app navigation (links, tabs, browser back) while this is true. */
  when: boolean
  /** Dialog title, e.g. "Discard this class?". */
  title: string
}

/**
 * Unsaved-changes guard for a form page: asks before leaving a dirty form. Navigate with
 * `SAVED_NAV_STATE` (`@/lib/nav-state`) to leave without asking after a successful save.
 */
export function UnsavedChangesGuard({ when, title }: Props) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when &&
      (nextLocation.state as Partial<typeof SAVED_NAV_STATE> | null)?.saved !== true &&
      currentLocation.pathname !== nextLocation.pathname,
  )

  return (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      title={title}
      description="The details you entered will be lost."
      cancelLabel="Keep editing"
      confirmLabel="Discard"
      onCancel={() => blocker.reset?.()}
      onConfirm={() => blocker.proceed?.()}
    />
  )
}
