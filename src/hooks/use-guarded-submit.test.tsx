import { fireEvent, render, screen } from '@testing-library/react'
import { useGuardedSubmit } from '@/hooks/use-guarded-submit'

function Form({ submit }: { submit: () => Promise<void> }) {
  const onSubmit = useGuardedSubmit(submit)
  return (
    <form aria-label="Form" onSubmit={onSubmit}>
      <button type="submit">Go</button>
    </form>
  )
}

it('runs one submit at a time and allows the next once it finishes', async () => {
  let finish!: () => void
  const submit = jest
    .fn<Promise<void>, []>()
    .mockImplementationOnce(() => new Promise<void>((resolve) => (finish = resolve)))
    .mockResolvedValue(undefined)
  render(<Form submit={submit} />)
  const form = screen.getByRole('form', { name: 'Form' })

  fireEvent.submit(form)
  fireEvent.submit(form)
  expect(submit).toHaveBeenCalledTimes(1)

  finish()
  await Promise.resolve()
  await Promise.resolve()
  fireEvent.submit(form)
  expect(submit).toHaveBeenCalledTimes(2)
})
