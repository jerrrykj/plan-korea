// Report for the final submission (npm run zip:final): how many curated places in
// public/data/places.seoul.json were checked on Naver Map (verifiedAt). Places not checked yet are
// submitted as draft data and labelled "Not checked" in the app (decision 2026-12-16), so this only
// warns; it fails only when the file is missing or empty.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const FILE = resolve(import.meta.dirname, '../public/data/places.seoul.json')
const places = JSON.parse(readFileSync(FILE, 'utf8')) as { id: string; verifiedAt?: string }[]
const unverified = places.filter((p) => !p.verifiedAt).map((p) => p.id)

if (places.length === 0) {
  console.log('✘ public/data/places.seoul.json has no places. Run "npm run data:build -- --include-unverified".')
  process.exitCode = 1
} else if (unverified.length) {
  console.log(`✔ ${places.length} places: ${places.length - unverified.length} checked on Naver Map, ${unverified.length} draft (shown as "Not checked" in the app).`)
  console.log('  To check more: npm run data:verify, then run zip:final again.')
} else {
  console.log(`✔ all ${places.length} places are checked on Naver Map`)
}
