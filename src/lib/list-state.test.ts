import type { UseQueryResult } from '@tanstack/react-query'
import { isListUnavailable, showHeaderAddButton } from '@/lib/list-state'

type State = Pick<UseQueryResult<unknown[]>, 'data' | 'isError' | 'isPending' | 'errorUpdateCount'>

const query = (state: Partial<State>) =>
  ({
    data: undefined,
    isError: false,
    isPending: false,
    errorUpdateCount: 0,
    ...state,
  }) as UseQueryResult<unknown[]>

const cases: Array<[string, Partial<State>, boolean, boolean]> = [
  // [description, query state, isListUnavailable, showHeaderAddButton]
  ['first load pending', { isPending: true }, false, false],
  ['first load failed', { isError: true, errorUpdateCount: 1 }, true, true],
  ['retry of a failed load in flight', { isPending: true, errorUpdateCount: 1 }, true, true],
  ['loaded empty', { data: [] }, false, false],
  ['loaded with items', { data: [1, 2] }, false, true],
  ['background refetch failed with items', { data: [1], isError: true }, false, true],
  ['background refetch failed while empty', { data: [], isError: true }, false, false],
]

it.each(cases)('%s', (_, state, unavailable, headerButton) => {
  expect(isListUnavailable(query(state))).toBe(unavailable)
  expect(showHeaderAddButton(query(state))).toBe(headerButton)
})
