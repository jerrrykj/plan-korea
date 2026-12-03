// Dev script: data/places-template.csv -> public/data/places.seoul.json
// Run with: npm run data:build                        (final data: only rows with verifiedAt)
//           npm run data:build -- --include-unverified (also rows not checked yet, to try the app)
// Every row is checked against the Place schema; problems are listed by spreadsheet row number.
// Unverified rows are drafts: their problems are listed as warnings and never fail the build.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { csvToRecords } from '../src/data/csv.ts'
import { rowToPlace } from '../src/data/rowToPlace.ts'
import type { Place } from '../src/data/placeSchema.ts'

const ROOT = resolve(import.meta.dirname, '..')
const INPUT = resolve(ROOT, 'data/places-template.csv')
const OUTPUT = resolve(ROOT, 'public/data/places.seoul.json')
const includeUnverified = process.argv.includes('--include-unverified')

const { records } = csvToRecords(readFileSync(INPUT, 'utf8'))
const places: Place[] = []
const problems: string[] = []
const draftProblems: string[] = []
const seenIds = new Map<string, number>()
let skipped = 0
let leftOut = 0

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

  const draft = !record.verifiedAt
  if (draft && !includeUnverified) {
    leftOut++
    return
  }
  const result = rowToPlace(record, { draft })
  if (result.ok) places.push(result.place)
  else (draft ? draftProblems : problems).push(...result.errors.map((e) => `${label}: ${e}`))
})

mkdirSync(dirname(OUTPUT), { recursive: true })
writeFileSync(OUTPUT, JSON.stringify(places, null, 2) + '\n')

const unverified = places.filter((p) => !p.verifiedAt).length
console.log(`✔ ${places.length} valid places written to public/data/places.seoul.json`)
if (skipped) console.log(`  (skipped ${skipped} EXAMPLE row)`)
if (leftOut) console.log(`  ${leftOut} rows without verifiedAt left out (add --include-unverified to try them in the app)`)
if (unverified) {
  console.log(`⚠ ${unverified} unverified places included - draft data for testing only, NOT for the final submission.`)
  console.log('  Run "npm run data:build" without the flag before submitting.')
}
if (draftProblems.length) {
  console.log(`\n⚠ ${draftProblems.length} problem(s) in unverified rows (left out, build not failed):`)
  for (const p of draftProblems) console.log(`  - ${p}`)
}
if (problems.length) {
  console.log(`\n✘ ${problems.length} problem(s) - fix these rows in the CSV and run again:`)
  for (const p of problems) console.log(`  - ${p}`)
  process.exitCode = 1
}
