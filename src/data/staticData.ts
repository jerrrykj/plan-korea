// Reads the static JSON files in public/data (seed places, sample trip, phrases, guide, tickets, highlights).
// Web build: fetched on demand. Portable build (`npm run build:portable`, one index.html that works when
// opened from a .zip by double-click): browsers block fetch() from file://, so the files are bundled in.

export const DATA_FILES = ['places.seoul.json', 'sample-trip.json', 'phrases.json', 'guide.json', 'tickets.json', 'highlights.json', 'deals.json', 'visit-guides.json'] as const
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
      'tickets.json': () => import('../../public/data/tickets.json'),
      'highlights.json': () => import('../../public/data/highlights.json'),
      'deals.json': () => import('../../public/data/deals.json'),
      'visit-guides.json': () => import('../../public/data/visit-guides.json'),
    } satisfies Record<DataFile, () => Promise<{ default: unknown }>>
    return (await bundled[file]()).default
  }
  const response = await fetchFn(dataUrl(file))
  if (!response.ok) throw new Error(`Could not load ${file} (HTTP ${response.status})`)
  return response.json()
}

/**
 * Public place file of one region (Tier B), or null when it does not exist yet
 * (the developer has not run `npm run data:public`). The portable build bundles the regions of the
 * 10 destinations (src/config/destinations.ts); keep this list in step with it.
 */
export async function loadRegionFile(region: string, fetchFn: typeof fetch = fetch): Promise<unknown> {
  if (import.meta.env.MODE === 'portable') {
    const bundled = import.meta.glob<{ default: unknown }>([
      '../../public/data/regions/seoul.json',
      '../../public/data/regions/busan.json',
      '../../public/data/regions/jeju.json',
      '../../public/data/regions/incheon.json',
      '../../public/data/regions/gyeongbuk.json',
      '../../public/data/regions/gangwon.json',
      '../../public/data/regions/daegu.json',
      '../../public/data/regions/jeonbuk.json',
      '../../public/data/regions/gwangju-jeonnam.json',
    ])
    const loader = bundled[`../../public/data/regions/${region}.json`]
    return loader ? (await loader()).default : null
  }
  const response = await fetchFn(`${import.meta.env.BASE_URL}data/regions/${region}.json`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Could not load region ${region} (HTTP ${response.status})`)
  // The dev server answers unknown paths with index.html instead of a 404.
  if (!(response.headers.get('content-type') ?? '').includes('json')) return null
  return response.json()
}
