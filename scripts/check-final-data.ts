// Guard for the final submission (npm run zip:final): every place in public/data/places.seoul.json
// must have verifiedAt. Fails when the JSON was built with "data:build --include-unverified".
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const FILE = resolve(import.meta.dirname, '../public/data/places.seoul.json')
const places = JSON.parse(readFileSync(FILE, 'utf8')) as { id: string; verifiedAt?: string }[]
const unverified = places.filter((p) => !p.verifiedAt).map((p) => p.id)

if (unverified.length) {
  console.log(`✘ ${unverified.length} of ${places.length} places have no verifiedAt: ${unverified.join(', ')}`)
  console.log('  Check them on Naver Map and fill verifiedAt, then run "npm run data:build" (without --include-unverified).')
  process.exitCode = 1
} else {
  console.log(`✔ all ${places.length} places are verified`)
}
