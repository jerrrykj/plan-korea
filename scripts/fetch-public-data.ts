// Dev script (proposal 5.7): downloads public tourism places from the Korea Tourism Organization
// English API (EngService2 on data.go.kr) and writes public/data/regions/<region>.json (Tier B).
// Run with: npm run data:public                  (all 17 provinces)
//           npm run data:public -- seoul busan   (only these regions)
// Needs a free service key in .env: KTO_SERVICE_KEY=... (see .env.example). The key never leaves this
// machine: the app reads only the JSON files written here and never calls the API.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { REGIONS } from '../src/config/regions.ts'
import { dropDuplicates } from '../src/core/publicData.ts'
import { KTO_CONTENT_TYPES, ktoItemToPlace, type KtoItem } from '../src/data/ktoItem.ts'
import { PlaceSchema, type Place } from '../src/data/placeSchema.ts'
import { RegionFileSchema } from '../src/data/regionFile.ts'

const ROOT = resolve(import.meta.dirname, '..')
const OUT_DIR = resolve(ROOT, 'public/data/regions')
const ENDPOINT = 'https://apis.data.go.kr/B551011/EngService2/areaBasedList2'
const PAGE_SIZE = 1000

if (existsSync(resolve(ROOT, '.env'))) process.loadEnvFile(resolve(ROOT, '.env'))
const rawKey = process.env.KTO_SERVICE_KEY?.trim()
if (!rawKey) {
  console.error('✖ KTO_SERVICE_KEY is missing. Copy .env.example to .env and paste your data.go.kr service key.')
  process.exit(1)
}
// data.go.kr shows an "encoded" and a "decoded" key; both work because the encoded one is decoded here.
const KEY = rawKey.includes('%') ? decodeURIComponent(rawKey) : rawKey

const wanted = process.argv.slice(2)
const regions = wanted.length ? REGIONS.filter((r) => wanted.includes(r.slug)) : REGIONS
if (wanted.length && regions.length !== wanted.length) {
  console.error(`✖ Unknown region. Use: ${REGIONS.map((r) => r.slug).join(', ')}`)
  process.exit(1)
}

const curated = JSON.parse(readFileSync(resolve(ROOT, 'public/data/places.seoul.json'), 'utf8')) as Place[]
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

type RegionQuery = { areaCode: string } | { lDongRegnCd: string }

async function fetchPage(query: RegionQuery, contentTypeId: string, pageNo: number): Promise<{ items: KtoItem[]; total: number }> {
  const params = new URLSearchParams({
    serviceKey: KEY,
    MobileOS: 'ETC',
    MobileApp: 'PlanKorea',
    _type: 'json',
    arrange: 'A',
    numOfRows: String(PAGE_SIZE),
    pageNo: String(pageNo),
    ...query,
    contentTypeId,
  })
  const res = await fetch(`${ENDPOINT}?${params}`)
  const text = await res.text()
  if (!res.ok || !text.trim().startsWith('{')) {
    // Key problems come back as XML (e.g. SERVICE_KEY_IS_NOT_REGISTERED_ERROR, LIMITED_NUMBER_OF_SERVICE_REQUESTS).
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 300)}`)
  }
  const body = JSON.parse(text).response
  const code = body?.header?.resultCode
  if (code !== '0000' && code !== '00') throw new Error(`API error ${code}: ${body?.header?.resultMsg}`)
  const item = body.body?.items?.item ?? []
  return { items: Array.isArray(item) ? item : [item], total: Number(body.body?.totalCount ?? 0) }
}

const snapshot = new Date().toISOString().slice(0, 10)
mkdirSync(OUT_DIR, { recursive: true })
let grandTotal = 0

for (const region of regions) {
  const byId = new Map<string, Place>()
  let rejected = 0
  // Newer records carry only the legal-district code, older ones only the area code: ask both, merge by id.
  const queries: RegionQuery[] = [{ lDongRegnCd: region.ldongCode }, ...region.areaCodes.map((areaCode) => ({ areaCode }))]
  for (const query of queries) for (const contentTypeId of Object.keys(KTO_CONTENT_TYPES)) {
    for (let page = 1; ; page++) {
      const { items, total } = await fetchPage(query, contentTypeId, page)
      for (const item of items) {
        const parsed = PlaceSchema.safeParse(ktoItemToPlace(item))
        if (parsed.success) byId.set(parsed.data.id, parsed.data)
        else rejected++
      }
      await sleep(200)
      if (page * PAGE_SIZE >= total || items.length === 0) break
    }
  }
  const places = dropDuplicates([...byId.values()], curated)
  const file = RegionFileSchema.parse({ region: region.slug, snapshot, places })
  writeFileSync(resolve(OUT_DIR, `${region.slug}.json`), JSON.stringify(file) + '\n')
  grandTotal += places.length
  const dupes = byId.size - places.length
  console.log(`✔ ${region.slug}: ${places.length} places (${rejected} without usable data, ${dupes} duplicates of curated places left out)`)
}

console.log(`\n✔ ${grandTotal} public places written to public/data/regions/ (snapshot ${snapshot})`)
