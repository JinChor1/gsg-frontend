import { render, screen } from '@testing-library/react'
import { FieldMessage } from '@/components/common/field-message'

it('renders nothing without a message', () => {
  const { container } = render(<FieldMessage id="name-error" />)
  expect(container).toBeEmptyDOMElement()
})

it('renders the message with its id and no alert role', () => {
  render(<FieldMessage id="name-error">Class name is required.</FieldMessage>)
  expect(screen.getByText('Class name is required.')).toHaveAttribute('id', 'name-error')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
