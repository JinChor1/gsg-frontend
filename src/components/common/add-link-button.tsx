import { PlusIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

type Props = {
  to: string
  /** Warms the target route chunk on intent (hover/focus/touch) so navigation feels instant. */
  prefetch: () => void
  children: ReactNode
}

/** "+ Add …" primary button linking to an Add page (list header and empty states). */
export function AddLinkButton({ to, prefetch, children }: Props) {
  return (
    <Button asChild>
      <Link to={to} onMouseEnter={prefetch} onFocus={prefetch} onTouchStart={prefetch}>
        <PlusIcon aria-hidden="true" data-icon="inline-start" />
        {children}
      </Link>
    </Button>
  )
}
