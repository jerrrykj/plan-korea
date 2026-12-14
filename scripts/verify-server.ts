// Dev tool: a checklist page for checking places on Naver Map, saving straight into data/places-template.csv.
// Run with: npm run data:verify   then open http://localhost:5180
// Only this computer can reach it (127.0.0.1). On start the CSV is copied to data/places-template.backup.csv.
// Each save is checked with the same rules as data:build (src/data/rowToPlace.ts); a place can only be
// marked verified when the row has no problems. Do not edit the CSV in another app while this runs.
import { copyFileSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import { parseCsv, toCsvLine } from '../src/data/csv.ts'
import { rowToPlace } from '../src/data/rowToPlace.ts'
import { naverMapSearchUrl } from '../src/core/naverLinks.ts'
import { applyEdit, checkingOrder, missingFields, priorityOf, searchQuery, type CsvRow } from '../src/data/verifyRows.ts'

const ROOT = resolve(import.meta.dirname, '..')
const CSV = resolve(ROOT, 'data/places-template.csv')
const BACKUP = resolve(ROOT, 'data/places-template.backup.csv')
const PAGE = resolve(import.meta.dirname, 'verify-tool.html')
const SAMPLE = resolve(ROOT, 'public/data/sample-trip.json')
const PORT = 5180

function readTable(): { header: string[]; rows: CsvRow[] } {
  const [header = [], ...body] = parseCsv(readFileSync(CSV, 'utf8'))
  return { header, rows: body.map((cells) => Object.fromEntries(header.map((h, i) => [h, (cells[i] ?? '').trim()]))) }
}

function writeTable(header: string[], rows: CsvRow[]): void {
  const temp = `${CSV}.tmp`
  writeFileSync(temp, [header, ...rows.map((r) => header.map((h) => r[h] ?? ''))].map(toCsvLine).join('\n') + '\n')
  renameSync(temp, CSV) // replace in one step, so a crash never leaves half a file
}

const sampleIds = new Set<string>(
  (JSON.parse(readFileSync(SAMPLE, 'utf8')) as { itinerary: { placeIds: string[] }[] }).itinerary.flatMap((d) => d.placeIds),
)

/** Problems the build would report for this row if it were verified. */
const problemsOf = (row: CsvRow): string[] => {
  const result = rowToPlace(row)
  return result.ok ? [] : result.errors
}

function view(row: CsvRow) {
  const google = (q: string) => `https://www.google.com/maps/search/${encodeURIComponent(q)}`
  return {
    row,
    priority: priorityOf(row, sampleIds),
    missing: missingFields(row),
    problems: problemsOf(row),
    links: {
      naver: naverMapSearchUrl(searchQuery(row)),
      google: google(row.addressKo || searchQuery(row)),
      pin: row.lat && row.lng ? google(`${row.lat},${row.lng}`) : null,
      source: /^https?:\/\//.test(row.sourceUrl ?? '') ? row.sourceUrl : null,
    },
  }
}

function send(res: ServerResponse, status: number, body: unknown, type = 'application/json; charset=utf-8'): void {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' })
  res.end(typeof body === 'string' ? body : JSON.stringify(body))
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  let text = ''
  for await (const chunk of req) {
    text += chunk
    if (text.length > 100_000) throw new Error('too large')
  }
  return JSON.parse(text)
}

async function save(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const body = (await readBody(req)) as { id?: unknown; values?: unknown; markVerified?: unknown }
  if (typeof body.id !== 'string' || typeof body.values !== 'object' || body.values === null) return send(res, 400, { error: 'bad request' })
  const { header, rows } = readTable()
  const index = rows.findIndex((r) => r.id === body.id)
  if (index === -1) return send(res, 404, { error: `no place ${body.id}` })

  const next = applyEdit(rows[index]!, body.values as Record<string, unknown>)
  const problems = problemsOf(next)
  if (typeof body.markVerified === 'string') {
    if (problems.length) return send(res, 422, { error: 'not verified: fix the problems first', place: view(next) })
    next.verifiedAt = body.markVerified
  } else if (next.verifiedAt && problems.length) {
    return send(res, 422, { error: 'this place is marked verified, so it must stay valid', place: view(next) })
  }
  rows[index] = next
  writeTable(header, rows)
  send(res, 200, { place: view(next) })
}

const server = createServer((req, res) => {
  const url = req.url ?? '/'
  if (req.method === 'GET' && url === '/') return send(res, 200, readFileSync(PAGE, 'utf8'), 'text/html; charset=utf-8')
  if (req.method === 'GET' && url === '/api/places') {
    return send(res, 200, { places: checkingOrder(readTable().rows, sampleIds).map(view) })
  }
  if (req.method === 'POST' && url === '/api/place') {
    return void save(req, res).catch((e: unknown) => send(res, 400, { error: e instanceof Error ? e.message : String(e) }))
  }
  send(res, 404, { error: 'not found' })
})

copyFileSync(CSV, BACKUP)
server.listen(PORT, '127.0.0.1', () => {
  console.log(`✔ Checking tool: http://localhost:${PORT}  (backup: data/places-template.backup.csv)`)
  console.log('  Stop with Ctrl+C. Then run: npm run data:build')
})
