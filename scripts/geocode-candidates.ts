// Dev script: data/places-candidates.csv -> new rows at the end of data/places-template.csv.
// Run with: npm run data:geocode
// Coordinates come from OpenStreetMap Nominatim (https://operations.osmfoundation.org/policies/nominatim/):
// at most 1 request per second, an own User-Agent, and every answer (also "not found") is kept in
// data/geocode-cache.json so the same query is never sent twice. Delete a cache entry to ask again.
// Optional: NOMINATIM_EMAIL=you@example.com adds a contact address to each request, as the policy suggests.
// Candidates already in the template (same nameEn + sourceUrl) are skipped, so the script can run again.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  candidateToRow, geocodeQueries, isNearArea, nextPlaceId, type Candidate, type Coords,
} from '../src/data/candidates.ts'
import { csvToRecords, parseCsv, toCsvLine } from '../src/data/csv.ts'

const ROOT = resolve(import.meta.dirname, '..')
const CANDIDATES = resolve(ROOT, 'data/places-candidates.csv')
const TEMPLATE = resolve(ROOT, 'data/places-template.csv')
const CACHE = resolve(ROOT, 'data/geocode-cache.json')
const ENDPOINT = 'https://nominatim.openstreetmap.org/search'
const USER_AGENT = 'PlanKorea-geocode-script/1.0 (student course project; one-off dev script)'
const MIN_GAP_MS = 1100 // a little over 1 s between requests

interface Hit extends Coords {
  category: string
  type: string
}
type Cache = Record<string, Hit | null>

const cache: Cache = existsSync(CACHE) ? (JSON.parse(readFileSync(CACHE, 'utf8')) as Cache) : {}
let lastRequestAt = 0
let requests = 0

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** First Nominatim result for the query (from the cache when asked before). */
async function lookup(query: string): Promise<Hit | null> {
  if (query in cache) return cache[query] ?? null
  const wait = lastRequestAt + MIN_GAP_MS - Date.now()
  if (wait > 0) await sleep(wait)
  lastRequestAt = Date.now()
  requests++
  const params = new URLSearchParams({ q: query, format: 'jsonv2', limit: '1', countrycodes: 'kr' })
  if (process.env.NOMINATIM_EMAIL) params.set('email', process.env.NOMINATIM_EMAIL)
  const response = await fetch(`${ENDPOINT}?${params}`, { headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'en' } })
  if (!response.ok) throw new Error(`Nominatim answered HTTP ${response.status} for "${query}" - stopped; run again later`)
  const [first] = (await response.json()) as { lat: string; lon: string; category: string; type: string }[]
  const hit = first ? { lat: Number(first.lat), lng: Number(first.lon), category: first.category, type: first.type } : null
  cache[query] = hit
  writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n') // saved after every answer, safe to stop
  return hit
}

type Outcome = { coords: Coords; precision: 'address' | 'street' } | { coords: null; reason: 'not found' | 'too far from area' }

async function geocode(c: Candidate): Promise<Outcome> {
  let sawFar = false
  const queries = geocodeQueries(c)
  for (const [i, query] of queries.entries()) {
    const hit = await lookup(query)
    if (!hit) continue
    if (!isNearArea(c.area, hit)) {
      sawFar = true
      continue
    }
    const streetOnly = (c.addressEn && i > 0) || hit.category === 'highway'
    return { coords: { lat: hit.lat, lng: hit.lng }, precision: streetOnly ? 'street' : 'address' }
  }
  return { coords: null, reason: sawFar ? 'too far from area' : 'not found' }
}

// ---- read both files ----
const candidates = csvToRecords(readFileSync(CANDIDATES, 'utf8')).records as unknown as Candidate[]
const [header = [], ...rows] = parseCsv(readFileSync(TEMPLATE, 'utf8'))
if (!header.includes('sourceUrl')) {
  // New column right after naverUrl; existing rows get an empty cell there.
  const at = header.indexOf('naverUrl') + 1 || header.length
  header.splice(at, 0, 'sourceUrl')
  for (const row of rows) row.splice(at, 0, '')
}
const col = (name: string) => header.indexOf(name)
const usedIds = new Set(rows.map((r) => r[col('id')] ?? ''))
const already = new Set(rows.map((r) => `${r[col('nameEn')]}|${r[col('sourceUrl')]}`))

// ---- geocode and append ----
const counts = { added: 0, skipped: 0, address: 0, street: 0 }
const missing: string[] = []
const noHours: string[] = []
let noNameKo = 0

for (const c of candidates) {
  if (already.has(`${c.nameEn}|${c.source}`)) {
    counts.skipped++
    continue
  }
  const outcome = await geocode(c)
  const id = nextPlaceId(c.area, usedIds)
  const row = candidateToRow(c, id, outcome.coords)
  rows.push(header.map((h) => row[h] ?? ''))
  counts.added++
  if (outcome.coords) counts[outcome.precision]++
  else missing.push(`${id} ${c.nameEn} (${c.candidateId}): ${outcome.reason}`)
  if (!row.hours) noHours.push(`${id} ${c.nameEn}: "${c.hoursFromSource}"`)
  if (!c.nameKo) noNameKo++
  process.stdout.write(`\r  ${counts.added} rows added, ${requests} Nominatim requests`)
}

writeFileSync(TEMPLATE, [header, ...rows].map(toCsvLine).join('\n') + '\n')

console.log(`\n✔ ${counts.added} candidates added to data/places-template.csv (${counts.skipped} already there)`)
console.log(`  coordinates: ${counts.address + counts.street} found (${counts.address} address-level, ${counts.street} only street or neighbourhood level)`)
console.log(`  not found: ${missing.length}${missing.length ? ' - enter lat/lng by hand:' : ''}`)
for (const m of missing) console.log(`    - ${m}`)
console.log(`  hours left empty (source vague or missing): ${noHours.length}`)
for (const h of noHours) console.log(`    - ${h}`)
console.log(`  no Korean name yet: ${noNameKo}`)
console.log('  All new rows have verifiedAt empty: check each on Naver Map, then fill verifiedAt.')
