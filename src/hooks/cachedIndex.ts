// Makes a hook that loads a static data file once per page load and shares its place-id index
// between components (tickets, highlights). An empty map is returned until the file has loaded.
import { useEffect, useState } from 'react'

export function cachedIndexHook<V>(load: () => Promise<Map<string, V>>): () => Map<string, V> {
  let cache: Promise<Map<string, V>> | null = null
  const empty = new Map<string, V>()
  return function useIndex() {
    const [index, setIndex] = useState(empty)
    useEffect(() => {
      let alive = true
      cache ??= load()
      cache.then(
        (loaded) => alive && setIndex(loaded),
        (error: unknown) => {
          console.error(error)
          cache = null
        },
      )
      return () => {
        alive = false
      }
    }, [])
    return index
  }
}
