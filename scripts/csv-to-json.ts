// Dev script: data/places-template.csv -> public/data/places.seoul.json
// Run with: npm run data:build
// Every row is checked against the Place schema; problems are listed by spreadsheet row number.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { csvToRecords } from '../src/data/csv.ts'
import { rowToPlace } from '../src/data/rowToPlace.ts'
import type { Place } from '../src/data/placeSchema.ts'

const ROOT = resolve(import.meta.dirname, '..')
const INPUT = resolve(ROOT, 'data/places-template.csv')
const OUTPUT = resolve(ROOT, 'public/data/places.seoul.json')

const { records } = csvToRecords(readFileSync(INPUT, 'utf8'))
const places: Place[] = []
const problems: string[] = []
const seenIds = new Map<string, number>()
let skipped = 0

records.forEach((record, index) => {
  const rowNumber = index + 2 // +1 for the header, +1 because spreadsheets count from 1
  const id = record.id ?? ''
  if (id.startsWith('EXAMPLE')) {
    skipped++
    return
  }
  const label = `Row ${rowNumber} (${id || 'no id'})`
  if (seenIds.has(id)) {
    problems.push(`${label}: id already used on row ${seenIds.get(id)}`)
    return
  }
  seenIds.set(id, rowNumber)

  const result = rowToPlace(record)
  if (result.ok) places.push(result.place)
  else problems.push(...result.errors.map((e) => `${label}: ${e}`))
})

mkdirSync(dirname(OUTPUT), { recursive: true })
writeFileSync(OUTPUT, JSON.stringify(places, null, 2) + '\n')

const unverified = places.filter((p) => !p.verifiedAt).length
console.log(`✔ ${places.length} valid places written to public/data/places.seoul.json`)
if (skipped) console.log(`  (skipped ${skipped} EXAMPLE row)`)
if (unverified) console.log(`⚠ ${unverified} places have no verifiedAt yet - check them on Naver Map (proposal 5.3)`)
if (problems.length) {
  console.log(`\n✘ ${problems.length} problem(s) - fix these rows in the CSV and run again:`)
  for (const p of problems) console.log(`  - ${p}`)
  process.exitCode = 1
}
