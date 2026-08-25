import { useCallback, useRef, useSyncExternalStore } from 'react'
import { createStore, type StateCreator, type StoreApi } from 'zustand/vanilla'

/**
 * Zustand 5's default React adapter builds getSnapshot as:
 *   useCallback(() => selector(api.getState()), [api, selector])
 *
 * Inline selectors therefore make a new getSnapshot every render. React 19's
 * useSyncExternalStore then treats that as a changed snapshot source, force-
 * rerenders, and hits "Maximum update depth exceeded".
 *
 * This wrapper keeps getSnapshot identity stable and caches the selected
 * value against the current store state reference.
 */
type UseBoundStore<T> = {
  (): T
  <U>(selector: (state: T) => U): U
} & StoreApi<T>

export function create<T>(initializer: StateCreator<T, [], []>): UseBoundStore<T> {
  const api = createStore(initializer)

  function useBoundStore<U = T>(selector?: (state: T) => U): U {
    const selectorRef = useRef(selector)
    selectorRef.current = selector
    const cacheRef = useRef<{ state: T; selected: U } | null>(null)

    const subscribe = useCallback((onChange: () => void) => api.subscribe(onChange), [])

    const getSnapshot = useCallback(() => {
      const state = api.getState()
      const cache = cacheRef.current
      if (cache && cache.state === state) return cache.selected

      const selected = selectorRef.current
        ? selectorRef.current(state)
        : (state as unknown as U)

      if (cache && Object.is(cache.selected, selected)) {
        cacheRef.current = { state, selected: cache.selected }
        return cache.selected
      }

      cacheRef.current = { state, selected }
      return selected
    }, [])

    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  }

  return Object.assign(useBoundStore, api) as UseBoundStore<T>
}
