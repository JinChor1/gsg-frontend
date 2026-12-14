import { useRef, type FormEvent } from 'react'

/**
 * Wraps an async form submit handler so it can't run twice at once: a second Enter can arrive
 * before the disabled fieldset/button has rendered. Returns an `onSubmit` handler.
 */
export function useGuardedSubmit(submit: (event: FormEvent<HTMLFormElement>) => Promise<void>) {
  const inFlight = useRef(false)
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (inFlight.current) return
    inFlight.current = true
    void submit(event).finally(() => {
      inFlight.current = false
    })
  }
}
