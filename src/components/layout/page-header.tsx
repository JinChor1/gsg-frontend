import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'

/**
 * Page title row: heading on the left, optional primary action on the right.
 * Also sets the document title (React 19 hoists <title> into <head>) and, after client-side
 * navigation (not the first load), moves focus to the heading so screen readers announce the page.
 */
export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { key } = useLocation()

  useEffect(() => {
    // 'default' is the key of the initial entry: leave focus alone on first load.
    if (key !== 'default') headingRef.current?.focus()
  }, [key])

  return (
    <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
      <title>{`${title} · School Portal`}</title>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-semibold tracking-tight outline-none"
      >
        {title}
      </h1>
      {action}
    </div>
  )
}
