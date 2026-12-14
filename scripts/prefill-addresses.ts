// Dev script: fills EMPTY addressKo cells of data/places-template.csv with a draft Korean address made from
// the English address in data/places-candidates.csv (src/data/koreanAddress.ts). Verified rows and cells
// that already have a value are never changed. Run with: npm run data:prefill-addresses
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { csvToRecords, parseCsv, toCsvLine } from '../src/data/csv.ts'
import { draftKoreanAddress } from '../src/data/koreanAddress.ts'

const ROOT = resolve(import.meta.dirname, '..')
const TEMPLATE = resolve(ROOT, 'data/places-template.csv')
const candidates = csvToRecords(readFileSync(resolve(ROOT, 'data/places-candidates.csv'), 'utf8')).records
const addressOf = new Map(candidates.map((c) => [c.nameEn ?? '', c.addressEn ?? '']))

const [header = [], ...rows] = parseCsv(readFileSync(TEMPLATE, 'utf8'))
const col = (name: string) => header.indexOf(name)
let filled = 0
const unknown: string[] = []
for (const row of rows) {
  if (row[col('addressKo')]?.trim() || row[col('verifiedAt')]?.trim()) continue
  const english = addressOf.get(row[col('nameEn')] ?? '')
  if (!english) continue
  const draft = draftKoreanAddress(english)
  if (draft) {
    row[col('addressKo')] = draft
    filled++
  } else {
    unknown.push(`${row[col('id')]}: ${english}`)
  }
}
writeFileSync(`${TEMPLATE}.tmp`, [header, ...rows].map(toCsvLine).join('\n') + '\n')
renameSync(`${TEMPLATE}.tmp`, TEMPLATE)
console.log(`✔ ${filled} Korean addresses drafted (check each on Naver Map before marking verified)`)
console.log(`  ${unknown.length} left empty (road not in the dictionary or no English address):`)
for (const u of unknown) console.log(`  - ${u}`)
