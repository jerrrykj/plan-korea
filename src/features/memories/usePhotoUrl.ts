// Object URL for a stored photo, released when the component goes away. null while loading or missing.
// Change `version` to read the same id again after its bytes were replaced.
import { useEffect, useState } from 'react'
import { getPhotoBlob } from './photoStorage'

export function usePhotoUrl(id: string, version = 0): { url: string | null; missing: boolean } {
  const [state, setState] = useState<{ id: string; url: string | null; missing: boolean }>({ id, url: null, missing: false })
  useEffect(() => {
    let alive = true
    let url: string | null = null
    getPhotoBlob(id).then(
      (blob) => {
        if (!alive) return
        url = blob ? URL.createObjectURL(blob) : null
        setState({ id, url, missing: !blob })
      },
      () => alive && setState({ id, url: null, missing: true }),
    )
    return () => {
      alive = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [id, version])
  return state.id === id ? { url: state.url, missing: state.missing } : { url: null, missing: false }
}
