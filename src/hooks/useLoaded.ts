// Runs an async loader once (e.g. a static JSON file from public/data) and reports its state.
import { useEffect, useState } from 'react'

export type Loaded<T> = { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error' }

export function useLoaded<T>(load: () => Promise<T>): Loaded<T> {
  const [state, setState] = useState<Loaded<T>>({ status: 'loading' })
  useEffect(() => {
    let alive = true
    load().then(
      (data) => alive && setState({ status: 'ready', data }),
      (error: unknown) => {
        console.error(error)
        if (alive) setState({ status: 'error' })
      },
    )
    return () => {
      alive = false
    }
  }, [load])
  return state
}
