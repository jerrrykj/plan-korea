// Seoul scenes: Home (Namsan + N Seoul Tower), Plan (Gwanghwamun), Wallet (Lotte World Tower).
// Detailed pen-and-ink line art in a 400 x 560 box; keep key shapes inside x 70–330 (phones crop the sides).
import { bricks, columns, fortressWall, fullRoof, lattice, pavilion, skyline, tower, windows } from './draw'
import { birds, bump, circle, contours, curve, forest, koreanCloud, pine, reflection, sun, waves, type Fn } from './nature'
import { BLUE, INK, JADE, RED, SUN, type ScenePart } from './palette'

const namsanRidge: Fn = (x) => 470 - 150 * bump(x, 200, 100)
const bukhan: Fn = (x) => 330 - 60 * bump(x, 80, 50) - 90 * bump(x, 320, 55) - 30 * bump(x, 200, 40)

function seoulTower(): string {
  let d = 'M178 326V306h44v20M174 306h52' + windows(180, 309, 40, 14, 8, 2) + 'M194 306V178M206 306V178'
  for (let y = 300; y > 186; y -= 14) d += `M194 ${y}h12M194 ${y}l12 -14M206 ${y}l-12 -14`
  d += 'M172 178h56l-5-16H177ZM181 162h38l-4-12h-30ZM186 150h28'
  for (let x = 178; x <= 222; x += 4) d += `M${x} 166v8`
  for (let x = 186; x <= 214; x += 4) d += `M${x} 153v6`
  d += 'M194 150V122h12v28M194 140h12M194 130h12M200 122V42M200 42v-6'
  for (let y = 114; y > 48; y -= 8) d += `M197 ${y}h6`
  return d
}

function cableCar(): string {
  let d = 'M84 496V478h26v18M80 478h34M88 484h6v6h-6ZM100 484h6v6h-6Z' + 'M110 482L176 336M112 487L178 341' + 'M134 472L140 416L146 472M137 452h6M138 436h4'
  for (const [x, y] of [[124, 451], [160, 371]] as const) d += `M${x} ${y}v8M${x - 8} ${y + 8}h16v13h-16ZM${x - 5} ${y + 11}h4v5h-4ZM${x + 1} ${y + 11}h4v5h-4Z`
  return d
}

export const namsan: ScenePart[] = [
  { color: SUN, d: sun(298, 100, 20), w: 1.1 },
  { color: BLUE, d: koreanCloud(84, 150, 0.9) + koreanCloud(236, 200, 0.7), w: 1.1 },
  { color: INK, d: birds([[120, 96], [136, 86], [152, 100], [110, 120]]), w: 1 },
  { color: BLUE, d: curve(bukhan), w: 1.1, o: 0.7 },
  { color: BLUE, d: contours(bukhan, 2, 10), w: 0.8, dash: true, o: 0.6 },
  { color: JADE, d: curve(namsanRidge), w: 1.8 },
  { color: JADE, d: contours(namsanRidge, 7, 12, 30, 370), w: 0.8, dash: true, o: 0.8 },
  { color: JADE, d: forest(3, namsanRidge, 50, 350, 52, 70, [172, 228], 525), w: 0.9 },
  { color: RED, d: fortressWall(namsanRidge, 96, 176, 10) + fortressWall(namsanRidge, 282, 340, 10), w: 0.9 },
  { color: RED, d: pavilion(248, 366, 22), w: 1 },
  { color: BLUE, d: seoulTower(), w: 1.3 },
  { color: RED, d: cableCar(), w: 1.1 },
  { color: BLUE, d: skyline(11, 0, 400, 540, 26, 80), w: 0.8, o: 0.9 },
  { color: BLUE, d: 'M0 546h400' + waves(0, 400, 552, 2, 6, 16), w: 0.9 },
]

const bugak: Fn = (x) => 300 - 150 * bump(x, 200, 110)

export const gwanghwamun: ScenePart[] = [
  { color: SUN, d: sun(300, 84, 18), w: 1.1 },
  { color: BLUE, d: koreanCloud(78, 118, 0.8) + koreanCloud(250, 150, 0.6), w: 1.1 },
  { color: INK, d: birds([[230, 110], [246, 100], [262, 116]]), w: 1 },
  { color: JADE, d: curve(bugak), w: 1.6 },
  { color: JADE, d: contours(bugak, 5, 12, 20, 380), w: 0.8, dash: true, o: 0.8 },
  { color: JADE, d: forest(5, bugak, 20, 380, 46, 50, [0, 0], 248), w: 0.9 },
  { color: RED, d: fullRoof(110, 290, 236, 212, 60) + columns(140, 260, 6, 240, 256), w: 0.9, o: 0.6 },
  { color: RED, d: fullRoof(60, 340, 300, 256, 90), w: 1.2 },
  { color: RED, d: 'M96 309h208' + columns(112, 288, 6, 309, 344) + lattice(112, 288, 5, 315, 340), w: 0.9 },
  { color: RED, d: fullRoof(8, 392, 384, 344, 92), w: 1.2 },
  { color: RED, d: 'M44 393h312' + columns(56, 344, 9, 393, 424), w: 1 },
  {
    color: BLUE,
    d:
      'M24 548V424h352v124M16 548h368' +
      bricks(24, 424, 352, 28, 14, 32) +
      bricks(24, 452, 56, 96, 14, 28) +
      bricks(124, 452, 44, 96, 14, 22) +
      bricks(232, 452, 44, 96, 14, 22) +
      bricks(320, 452, 56, 96, 14, 28) +
      'M168 548V488a32 32 0 0 1 64 0V548M80 548V500a22 22 0 0 1 44 0V548M276 548V500a22 22 0 0 1 44 0V548',
    w: 0.9,
  },
  { color: BLUE, d: 'M164 548V488a36 36 0 0 1 72 0V548', w: 1.3 },
]

const lotteHalf: Fn = (y) => 34 * ((y - 40) / 430) ** 0.62
const coaster: Fn = (x) => 470 - 70 * bump(x, 300, 12) - 50 * bump(x, 330, 10)

function castle(): string {
  return (
    'M66 470h94M96 470V384h32v86M96 384l16-48 16 48M112 336V316l12 5-12 5' +
    windows(100, 392, 24, 44, 2, 4) +
    'M72 470V404h18v66M72 404l9-28 9 28M81 376v-10l8 3-8 3M134 470V410h18v60M134 410l9-26 9 26' +
    'M90 440h6v-4h0M128 446h6M104 470v-20a8 8 0 0 1 16 0v20M76 420h10M138 424h10M76 436h10M138 440h10'
  )
}

function coasterTrack(): string {
  let d = curve(coaster, 282, 346, 0, 3) + curve(coaster, 282, 346, 5, 3)
  for (let x = 284; x <= 344; x += 6) d += `M${x} ${(coaster(x) + 5).toFixed(1)}V470`
  return d
}

export const lotte: ScenePart[] = [
  { color: SUN, d: circle(296, 150, 22) + 'M296 128q-12 22 0 44M296 128q12 22 0 44', w: 1.1 },
  { color: RED, d: 'M280 166l8 22M312 166l-8 22M288 188h16v9h-16Z', w: 1 },
  { color: BLUE, d: koreanCloud(78, 110, 0.8) + koreanCloud(250, 250, 0.6), w: 1.1 },
  { color: INK, d: birds([[110, 140], [126, 130], [96, 156]]), w: 1 },
  { color: BLUE, d: skyline(21, 0, 400, 470, 16, 56), w: 0.8, o: 0.6 },
  { color: JADE, d: tower(200, 40, 470, lotteHalf, 10), w: 1 },
  { color: JADE, d: 'M200 40V20M200 20v-6M190 70l20 30M210 70l-20 30M186 96l28 36M214 96l-28 36', w: 1.2 },
  { color: BLUE, d: 'M122 470V432h156v38' + windows(126, 436, 148, 30, 14, 3), w: 0.9 },
  { color: RED, d: castle(), w: 1 },
  { color: RED, d: coasterTrack(), w: 0.9 },
  { color: BLUE, d: 'M0 486h400' + waves(0, 400, 494, 6, 9, 22), w: 0.9 },
  { color: JADE, d: reflection([186, 200, 214], 494, 548), w: 0.9, o: 0.7 },
  { color: JADE, d: pine(74, 486, 18) + pine(88, 486, 13) + pine(340, 486, 18) + pine(326, 486, 12), w: 1 },
]
