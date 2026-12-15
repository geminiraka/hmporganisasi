import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

export function useApi(path, deps = []) {
  const [state, setState] = useState({ data: null, loading: Boolean(path), error: null })
  const [tick, setTick] = useState(0)

  const reload = useCallback(() => {
    setTick((value) => value + 1)
  }, [])

  useEffect(() => {
    if (!path) {
      setState({ data: null, loading: false, error: null })
      return undefined
    }

    let active = true
    setState((previous) => ({ ...previous, loading: true, error: null }))

    api(path, { fresh: tick > 0 })
      .then((data) => {
        if (active) {
          setState({ data, loading: false, error: null })
        }
      })
      .catch((error) => {
        if (active) {
          setState({ data: null, loading: false, error })
        }
      })

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, tick, ...deps])

  return { ...state, reload }
}
