import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'

type Props = {
  open: boolean
  title: string
  description?: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Lightweight confirm dialog on the native <dialog> element: modal, focus-trapped, Esc to
 * cancel and focus restored by the browser — without the Radix Dialog bundle cost.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-dialog-title"
      aria-describedby={description ? 'confirm-dialog-description' : undefined}
      // Esc fires `cancel`: route it through onCancel so the parent state stays in sync.
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
      className="bg-background text-foreground m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl p-6 shadow-lg ring-1 ring-black/10 backdrop:bg-black/40"
    >
      {open && (
        <>
          <h2 id="confirm-dialog-title" className="text-base font-semibold">
            {title}
          </h2>
          {description && (
            <p id="confirm-dialog-description" className="text-muted-foreground mt-2 text-sm">
              {description}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2">
            {/* The safe action gets initial focus. */}
            <Button variant="outline" autoFocus onClick={onCancel}>
              {cancelLabel}
            </Button>
            <Button onClick={onConfirm}>{confirmLabel}</Button>
          </div>
        </>
      )}
    </dialog>
  )
}
