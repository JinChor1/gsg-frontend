import debounce from 'lodash-es/debounce'
import { useEffect, useMemo, useState } from 'react'

/**
 * Returns `value` after it has stopped changing for `wait` ms.
 * Use for search/filter inputs so typing doesn't trigger a query per keystroke.
 */
export function useDebouncedValue<T>(value: T, wait = 300): T {
  const [debounced, setDebounced] = useState(value)
  const update = useMemo(() => debounce(setDebounced, wait), [wait])

  useEffect(() => {
    update(value)
  }, [update, value])

  useEffect(() => () => update.cancel(), [update])

  return debounced
}
