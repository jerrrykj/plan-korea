// Photo bytes live in IndexedDB (proposal 5.6), keyed by PhotoMeta.id; only metadata is in localStorage.
import { clear, createStore, del, delMany, get, set } from 'idb-keyval'

const store = createStore('plan-korea-photos', 'blobs')

export const savePhotoBlob = (id: string, blob: Blob): Promise<void> => set(id, blob, store)
export const getPhotoBlob = (id: string): Promise<Blob | undefined> => get<Blob>(id, store)
export const deletePhotoBlob = (id: string): Promise<void> => del(id, store)
export const deletePhotoBlobs = (ids: readonly string[]): Promise<void> => delMany([...ids], store)
export const clearPhotoBlobs = (): Promise<void> => clear(store)

/** Key of a trend's reference screenshot (F12.1) in the same store; it never leaves the device. */
export const trendShotKey = (trendId: string): string => `trend-shot:${trendId}`

/** Asks the browser to keep the photos when storage runs low (proposal 5.6). Fine if it says no. */
export async function requestPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage?.persisted && !(await navigator.storage.persisted())) await navigator.storage.persist?.()
  } catch {
    // Not supported: photos are still stored, just without the extra protection.
  }
}
