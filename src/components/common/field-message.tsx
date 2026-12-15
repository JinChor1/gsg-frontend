import type { ReactNode } from 'react'

/**
 * Field error text, linked to its control via aria-describedby. Deliberately not
 * role="alert": on submit focus moves to the first invalid field, which announces it.
 */
export function FieldMessage({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null
  return (
    <p id={id} className="text-destructive text-sm">
      {children}
    </p>
  )
}
