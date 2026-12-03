// Reads the static JSON files in public/data (seed places, sample trip, phrases, guide).
// Web build: fetched on demand. Portable build (`npm run build:portable`, one index.html that works when
// opened from a .zip by double-click): browsers block fetch() from file://, so the files are bundled in.

export const DATA_FILES = ['places.seoul.json', 'sample-trip.json', 'phrases.json', 'guide.json'] as const
export type DataFile = (typeof DATA_FILES)[number]

export const dataUrl = (file: DataFile): string => `${import.meta.env.BASE_URL}data/${file}`

export async function loadDataFile(file: DataFile, fetchFn: typeof fetch = fetch): Promise<unknown> {
  if (import.meta.env.MODE === 'portable') {
    // Only this branch is kept in the portable build, so the web build does not bundle the data.
    const bundled = {
      'places.seoul.json': () => import('../../public/data/places.seoul.json'),
      'sample-trip.json': () => import('../../public/data/sample-trip.json'),
      'phrases.json': () => import('../../public/data/phrases.json'),
      'guide.json': () => import('../../public/data/guide.json'),
    } satisfies Record<DataFile, () => Promise<{ default: unknown }>>
    return (await bundled[file]()).default
  }
  const response = await fetchFn(dataUrl(file))
  if (!response.ok) throw new Error(`Could not load ${file} (HTTP ${response.status})`)
  return response.json()
}
